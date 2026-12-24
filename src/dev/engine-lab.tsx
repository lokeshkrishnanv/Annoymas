import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { CHAPTERS, PAGE_LABELS, type PageId } from '../data/chapters';
import { LOADERS } from '../data/copy/loaders';
import {
  chaos,
  useButtonMount,
  useButtonView,
  useChaos,
  useChaosEngine,
  type ButtonClass,
  type ChaosLevel,
  type MIKind,
  type MotionPref,
  type NavTrollId,
  type Popup,
  type SeqId,
} from '../core/engine';
import { mountGallery, Section } from './GalleryShell';

/*
 * Engine lab: a plain functional debug view of the whole Annoyance Engine state, with controls to fire every
 * event, sequence, loader and nav troll and to simulate MIs. URL params: ?ambient=0 ?opening=0 ?entry=0
 * ?hash=0 ?scale=10 ?fresh=1 (clears the session record before the engine hydrates; ?fresh=2 also clears localStorage).
 */

const params = new URLSearchParams(window.location.search);
const opt = (k: string) => params.get(k) !== '0';

const box: CSSProperties = { border: '1px solid #2B1B12', padding: 8, margin: '4px 0', fontSize: 13, lineHeight: 1.35 };
const btn = 'font-sans text-small border border-cocoa bg-snow px-2 py-1 m-0.5 cursor-pointer';
const mono: CSSProperties = { fontSize: 12, whiteSpace: 'pre-wrap', margin: 0 };

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={box} className="bg-ivory text-cocoa">
      <h3 className="font-sans" style={{ fontSize: 14, fontWeight: 700, margin: '0 0 4px' }}>
        {title}
      </h3>
      {children}
    </section>
  );
}

function B({ children, onClick, testid }: { children: ReactNode; onClick: () => void; testid?: string }) {
  return (
    <button type="button" className={btn} onClick={onClick} data-testid={testid} data-chaos-safe="">
      {children}
    </button>
  );
}

const PAGES = CHAPTERS.map((c) => c.id);
const EVENTS = ['P01', 'P02', 'P03', 'P05', 'P06', 'P08', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16', 'P17', 'V06', 'E01', 'V02', 'V01', 'HM-CURTAIN', 'V03', 'V04', 'V05', 'V11', 'V12', 'V13', 'V14', 'V09', 'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09', 'B10', 'B11', 'B12'];
const SEQS: SeqId[] = ['S1', 'S2', 'S3', 'S4', 'S5'];
const NAVS: NavTrollId[] = ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09', 'N10', 'N11', 'N12', 'C01', 'C02', 'C03', 'C04'];

/** A fake trollable control rendered from its ButtonView. */
function FakeButton({ k, label, kind = 'cta', essential, cls, partners }: { k: string; label: string; kind?: MIKind; essential?: boolean; cls?: ButtonClass; partners?: string[] }) {
  useButtonMount({ key: k, kind, essential, cls });
  const v = useButtonView(k);
  const [ran, setRan] = useState(0);
  const tx = (v.dodge?.x ?? 0) + (v.swap?.dx ?? 0);
  const ty = (v.dodge?.y ?? 0) + (v.swap?.dy ?? 0);
  const shown = v.vanished ? v.vanished.card : v.safety ? v.safety.label : v.flinch ? v.flinch.label : v.jealous ? v.jealous.label : (v.proof?.to ?? v.label ?? label);
  return (
    <span style={{ display: 'inline-block', margin: 4, position: 'relative' }}>
      <button
        type="button"
        data-troll-key={k}
        aria-label={label}
        aria-busy={v.busy || undefined}
        className={btn}
        style={{ transform: `translate(${tx}px, ${ty}px) scale(${v.scale}) rotate(${v.wobble?.deg ?? 0}deg)`, transition: 'transform 220ms', opacity: v.vanished ? 0.3 : 1, minWidth: 120 }}
        onPointerEnter={(ev) => chaos.hover({ key: k, kind, essential, cls, el: ev.currentTarget, modality: ev.pointerType === 'touch' ? 'touch' : 'mouse', pointer: { x: ev.clientX, y: ev.clientY } })}
        onPointerLeave={() => chaos.hoverEnd(k)}
        onClick={(ev) =>
          void chaos.interact({
            key: k,
            kind,
            essential,
            cls,
            partners,
            el: ev.currentTarget,
            modality: ev.detail === 0 ? 'keyboard' : 'mouse',
            pointer: { x: ev.clientX, y: ev.clientY },
            action: () => setRan((n) => n + 1),
          })
        }
      >
        {v.proof ? <s style={{ marginRight: 4 }}>{v.proof.from ?? label}</s> : null}
        {shown}
      </button>
      <span style={mono}> ran {ran}</span>
      {v.chip ? <span style={{ ...mono, marginLeft: 6 }} className="text-red">[{v.chip.text}]</span> : null}
      {v.laugh ? <span style={{ ...mono, marginLeft: 6 }}>[{v.laugh.text}]</span> : null}
      {v.pretend ? <span style={{ ...mono, marginLeft: 6 }}>[{v.pretend.stage}: {v.pretend.stage === 'real' ? v.pretend.line : v.pretend.stamp}]</span> : null}
      {v.strip ? <StripLine id={v.strip} /> : null}
      {v.decoy ? (
        <button type="button" className={btn} data-chaos-safe="" onClick={() => chaos.decoyClick(k)}>
          {v.decoy.label} {v.decoy.chip ?? ''}
        </button>
      ) : null}
      {v.tooltip ? <span style={{ ...mono, marginLeft: 6 }}>tip: {v.tooltip.text}</span> : null}
    </span>
  );
}

function StripLine({ id }: { id: string }) {
  const p = useChaos((s) => s.progress[id] ?? null);
  if (!p) return null;
  return (
    <span style={{ ...mono, marginLeft: 6 }}>
      [{p.value}% {p.line}]{' '}
      <B onClick={() => chaos.cancelProgress(id)}>Cancel</B>
    </span>
  );
}

function PopupCard({ p }: { p: Popup }) {
  const actions = 'actions' in p && Array.isArray(p.actions) ? p.actions : p.kind === 'complaint' ? p.options : [];
  const verdictActions = p.kind === 'form' && p.verdict ? p.verdict.actions : [];
  const title = 'title' in p && typeof p.title === 'string' ? p.title : p.kind === 'tape' ? p.text : p.kind === 'scribble' ? p.text : p.kind === 'bauble' ? p.label : p.kind === 'calling-card' ? p.text : p.kind === 'form' ? p.question : p.kind === 'permission' ? p.request : p.kind === 'cover' ? p.sign : p.kind === 'exe' ? p.headline : '';
  return (
    <div data-popup={p.kind} data-popup-id={p.id} data-slot={p.slot} style={box} className={p.slot === 'centre' ? 'bg-buff' : 'bg-snow'}>
      <pre style={mono}>
        #{p.id} {p.kind} slot={p.slot} stack={p.stack} stage={p.stage} {p.essential ? 'ESSENTIAL ' : ''}
        {p.legal ? 'LEGAL ' : ''}
        {p.clingy ? 'CLINGY ' : ''}
        {p.chain ? `chain=${p.chain.seq}:${p.chain.step}/${p.chain.length} ` : ''}src={p.source} ev={p.eventId ?? '-'} auto={p.autoAt ? Math.max(0, Math.round((p.autoAt - chaos.now()) / 100) / 10) : '-'}
        {'\n'}
        {title}
        {p.kind === 'love' ? ` [step ${p.step}${p.frozen ? ' frozen' : ''}${p.slip ? ' slip' : ''}${p.falling ? ' falling' : ''}]` : ''}
        {p.kind === 'form' && p.sheets ? ` [sheets ${p.sheets.length}${p.verdict ? ' + verdict' : ''}]` : ''}
        {p.kind === 'exe' ? ` [${p.exeStage ?? 'single'}${p.wanted ? `: ${p.wanted.tinsel ?? ''}` : ''}]` : ''}
        {p.kind === 'press' || (p.kind === 'exe' && p.progressId) ? <ProgressLine id={p.kind === 'press' ? p.progressId : (p.progressId as string)} /> : null}
        {p.kind === 'complaint' && p.reply ? ` reply: ${p.reply}` : ''}
      </pre>
      {[...actions, ...verdictActions].map((a) => (
        <button key={a.value} type="button" className={btn} onClick={() => chaos.act(p.id, a.value)} onPointerEnter={() => chaos.popupHover(p.id, a.value === 'accept' ? 'accept' : a.value)}>
          {a.label}
        </button>
      ))}
      {p.kind === 'permission'
        ? (p.swapped ? (['block', 'allow'] as const) : (['allow', 'block'] as const)).map((v) => (
            <button key={v} type="button" className={btn} onPointerEnter={() => v === 'block' && chaos.popupHover(p.id, 'block')} onClick={() => chaos.act(p.id, v)}>
              {v === 'allow' ? p.allow : p.block}
            </button>
          ))
        : null}
      {p.kind === 'love' || p.kind === 'calling-card' ? (
        <button type="button" className={btn} onClick={() => chaos.act(p.id, 'button')}>
          {p.button}
        </button>
      ) : null}
      {p.kind === 'press' ? (
        <button type="button" className={btn} onClick={() => chaos.act(p.id, 'stop')}>
          {p.stopLabel}
        </button>
      ) : null}
      <button type="button" className={btn} aria-label="Close" data-testid={`close-${p.id}`} onClick={() => chaos.closePopup(p.id)}>
        X
      </button>
    </div>
  );
}

function ProgressLine({ id }: { id: string }) {
  const p = useChaos((s) => s.progress[id] ?? null);
  if (!p) return <> (progress done)</>;
  return (
    <>
      {'\n'}progress {p.value}% {p.phase} hang {Math.round(p.hangElapsedMs / 100) / 10}s : {p.line}
    </>
  );
}

function StatePanels() {
  const s = useChaos((x) => x);
  const [, tick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 500);
    return () => window.clearInterval(id);
  }, []);
  const now = chaos.now();
  const snap = chaos.dev.snapshot();
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 8 }}>
      <Panel title="Core">
        <pre style={mono} data-testid="core">
          page={s.page} prev={s.prevPage ?? '-'} visit={s.visit} tier={String(s.tier)} rage={s.rage} level={s.rageLevel} maxed={String(s.rageMaxed)}
          {'\n'}seqCount={s.seqCount} chain={s.chain ? `${s.chain.seq}:${s.chain.step}/${s.chain.length}` : '-'} cooling={String(s.cooling)} cooldownLeft=
          {Math.max(0, Math.round(s.cooldownUntil - now))} scrim={String(s.scrim)}
          {'\n'}fullscreen={s.fullscreen ?? '-'} probation={String(s.probation)} peaceLeft={Math.max(0, Math.round(s.peaceUntil - now))} reduced={String(s.reducedMotion)}
          {'\n'}timers={snap.timers} peak={snap.timerPeak} onScreen={snap.onScreen} centre={snap.centre} activeMs={snap.activeMs} scale={chaos.dev.timeScale}
          {'\n'}pills={s.ragePills.map((p) => p.text).join(' | ') || '-'} again={s.rageAgain ? 'AGAIN?' : '-'}
          {'\n'}tabTitle={s.tabTitle ?? '-'} shake={s.shake ? `${s.shake.ms}ms ${s.shake.px}px` : '-'} proof={s.proof.count}/{s.proof.level} sweep {s.proof.sweep}
        </pre>
      </Panel>
      <Panel title="MI ledger">
        <pre style={mono} data-testid="mi">
          total={s.mi.total} trolled={s.mi.trolled} heavy={s.mi.heavy} ratio={s.mi.ratio.toFixed(3)} debt={s.mi.debt.toFixed(2)} streak={s.mi.cleanStreak}
          {'\n'}window={s.mi.window.join('')}
          {'\n'}last={s.mi.lastEventIds.join(' ')}
          {'\n'}section {s.section.page} visit {s.section.visit}: {s.section.distinct.join(' ')}
        </pre>
      </Panel>
      <Panel title="Nav ledger and cosmetics">
        <pre style={mono} data-testid="nav">
          trolls={s.nav.trolls} interceptions={s.nav.interceptions} cosmetics={s.nav.cosmetics} left={s.nav.budgetLeft} reservedLeft={s.nav.reservedLeft}
          {'\n'}signatures={s.nav.signatureDone.join(' ') || '-'} cleanNext={s.nav.cleanNext.join(' ') || '-'} back={s.nav.backConfirms} fullscreen={s.nav.fullscreenLoaders}
          {'\n'}labels={JSON.stringify(s.cosmetics.labels)} manicule={s.cosmetics.manicule ? `${s.cosmetics.manicule.wrong}${s.cosmetics.manicule.pointAtUser ? ' at you' : ''}` : '-'}
          {'\n'}swap={s.cosmetics.swap ? `${s.cosmetics.swap.a}/${s.cosmetics.swap.b}` : '-'} dispatch={s.cosmetics.dispatchSwap ? `${s.cosmetics.dispatchSwap.a}/${s.cosmetics.dispatchSwap.b}` : '-'}
          {'\n'}folio={s.cosmetics.folio ? `${s.cosmetics.folio.crumbs.join(' / ')} ${s.cosmetics.folio.pageLabel}` : '-'}
        </pre>
        {s.cosmetics.folio ? s.cosmetics.folio.crumbs.map((c, i) => <B key={c + i} onClick={() => chaos.crumbClick(i)}>{c}</B>) : null}
      </Panel>
      <Panel title="Interstitial">
        {s.interstitial ? (
          <div data-interstitial={s.interstitial.id}>
            <pre style={mono}>{JSON.stringify(s.interstitial)}</pre>
            {['proceed', 'prepared', 'minute', 'elf', 'lift', 'enter', 'open', 'with-elf', 'abort', 'read', 'show', 'not-yet', 'turn', 'back', 'onward', 'go'].map((a) => (
              <B key={a} onClick={() => chaos.interstitialAct(a)}>{a}</B>
            ))}
            <span onPointerEnter={() => chaos.interstitialHover('prepared')} style={mono}> [hover prepared]</span>
          </div>
        ) : (
          <pre style={mono}>none</pre>
        )}
      </Panel>
      <Panel title="Progress">
        {Object.values(s.progress).map((p) => (
          <div key={p.id} data-progress={p.id} data-surface={p.surface} data-press-room={p.surface === 'page' || p.surface === 'overlay' ? '' : undefined}>
            <pre style={mono}>
              {p.id} {p.surface} {p.value}% {p.phase} hang {Math.round(p.hangElapsedMs)}/{p.hangMs} {p.twitch ? 'twitch ' : ''}
              {p.thumps ? `thumps ${p.thumps} ` : ''}
              {p.notice ? `notice: ${p.notice}` : ''}
              {'\n'}
              {p.title}: {p.line}
            </pre>
            {p.cancellable ? <B onClick={() => chaos.cancelProgress(p.id)}>{p.cancelLabel}</B> : null}
          </div>
        ))}
        {Object.keys(s.progress).length === 0 ? <pre style={mono}>none</pre> : null}
      </Panel>
      <Panel title="Elf, visuals, signals, game">
        <pre style={mono} data-testid="elf">
          elf visible={String(s.elf.visible)} mood={s.elf.mood} entrance={s.elf.entrance} exit={s.elf.exit} bubble={s.elf.bubbleId} compact={String(s.elf.compact)} phone={String(s.elf.telephone)}
          {'\n'}line: {s.elf.line || '-'}
          {'\n'}peek: {s.elf.peek ? `${s.elf.peek.perch} ${s.elf.peek.side}` : '-'}
          {'\n'}visuals: {s.visuals.map((v) => `${v.type}${v.type === 'V01' ? `:${v.variant}:${v.target}:${v.open.toFixed(2)}` : v.type === 'V11' ? `:${v.text}` : v.type === 'V05' ? `:${v.reason}` : ''}`).join(' | ') || '-'}
          {'\n'}signals: {Object.keys(s.signals).join(' ') || '-'}
          {'\n'}game: {s.game.active ?? '-'} {s.game.heckle ? s.game.heckle.line : ''}
        </pre>
        <B onClick={() => chaos.pokeElf()}>poke elf</B>
        <B onClick={() => chaos.summonElf()}>summon</B>
        <B onClick={() => chaos.closeElfBubble()}>close bubble</B>
        <B onClick={() => chaos.pullCurtain()}>pull curtain</B>
        <B onClick={() => chaos.tugGarland()}>tug garland</B>
        <B onClick={() => chaos.pokeTree()}>poke tree</B>
      </Panel>
      <Panel title="Proclamation and records">
        <pre style={mono} data-testid="records">
          proclamation open={String(s.proclamation.open)} n={s.proclamation.n} tinsel={s.proclamation.tinsel?.line ?? '-'}
          {'\n'}letter={s.proclamation.letter ?? '-'}
          {'\n'}achievements={s.achievements.join(' ') || '-'}
          {'\n'}challenges={s.challenges.join(' ') || '-'} nickname={s.nickname}
          {'\n'}stats shown={s.stats.popupsShown} closed={s.stats.popupsClosed} trolls={s.stats.trolls} clicks={s.stats.buttonClicks} rageClicks={s.stats.rageClicks} at99={s.stats.loadersAt99} peak={s.stats.peakRage}
          {'\n'}board={s.leaderboard.length} sheets={JSON.stringify(s.ui)} settings={JSON.stringify(s.settings)}
        </pre>
        {s.proclamation.open ? (
          <div data-proclamation="">
            <B onClick={() => chaos.closeProclamation('keep')}>KEEP THE TITLE</B>
            <B onClick={() => chaos.closeProclamation('pardon')}>ACCEPT THE PARDON</B>
          </div>
        ) : null}
      </Panel>
      <Panel title={`Popups (${s.popups.length}) and queue (${s.queue.length})`}>
        {s.popups.map((p) => (
          <PopupCard key={p.id} p={p} />
        ))}
        <pre style={mono}>queue: {s.queue.map((q) => `${q.kind}:${q.title}`).join(' | ') || '-'}</pre>
      </Panel>
    </div>
  );
}

function Controls() {
  const [to, setTo] = useState<PageId>('games');
  return (
    <Panel title="Controls">
      <div>
        <strong className="font-sans text-small">Navigate (nav MI): </strong>
        {PAGES.map((p) => (
          <button
            key={p}
            type="button"
            className={btn}
            data-testid={`nav-${p}`}
            data-troll-key={`nav:${p}`}
            onClick={() => void chaos.interact({ key: `nav:${p}`, kind: 'nav', action: () => chaos.navigate(p, 'nav') })}
          >
            {PAGE_LABELS[p]}
          </button>
        ))}
        <B onClick={() => chaos.goBack()}>Back sign</B>
        <B onClick={() => window.history.back()}>browser back</B>
      </div>
      <div>
        <strong className="font-sans text-small">Events: </strong>
        {EVENTS.map((id) => (
          <B key={id} testid={`fire-${id}`} onClick={() => void chaos.dev.fire(id, 'lab:cta')}>
            {id}
          </B>
        ))}
      </div>
      <div>
        <strong className="font-sans text-small">Sequences: </strong>
        {SEQS.map((id) => (
          <B key={id} testid={`seq-${id}`} onClick={() => void chaos.dev.fireSequence(id)}>
            {id}
          </B>
        ))}
        <strong className="font-sans text-small"> Loaders: </strong>
        {Object.keys(LOADERS).map((id) => (
          <B key={id} testid={`loader-${id}`} onClick={() => void chaos.dev.fireLoader(id)}>
            {id}
          </B>
        ))}
      </div>
      <div>
        <strong className="font-sans text-small">Nav trolls to </strong>
        <select value={to} onChange={(e) => setTo(e.target.value as PageId)} className="font-sans text-small" data-chaos-safe="">
          {PAGES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        {NAVS.map((id) => (
          <B key={id} testid={`navtroll-${id}`} onClick={() => chaos.dev.fireNav(id, to)}>
            {id}
          </B>
        ))}
      </div>
      <div>
        <B testid="reset" onClick={() => chaos.reset()}>RESET CHAOS</B>
        <B testid="mute" onClick={() => chaos.toggleMute()}>MUTE</B>
        {(['mild', 'medium', 'maximum'] as ChaosLevel[]).map((l) => (
          <B key={l} onClick={() => chaos.setChaos(l)}>
            {l}
          </B>
        ))}
        {(['system', 'reduced', 'full'] as MotionPref[]).map((m) => (
          <B key={m} onClick={() => chaos.setMotion(m)}>
            motion {m}
          </B>
        ))}
        <B onClick={() => chaos.openCabinet(!chaos.state.ui.cabinet)}>cabinet</B>
        <B onClick={() => chaos.openContents(!chaos.state.ui.contents)}>contents</B>
        <B onClick={() => chaos.openPrivacy(!chaos.state.ui.privacy)}>privacy</B>
        <B onClick={() => chaos.addRage(10, 'Dev')}>rage +10</B>
        <B onClick={() => chaos.dev.rageTo(100)}>rage 100</B>
        <B onClick={() => chaos.shake(2000)}>shake 2000</B>
        <B onClick={() => chaos.gameStart('chimney')}>game start</B>
        <B onClick={() => chaos.gameEnd('chimney', { won: true, score: 10 })}>game win</B>
        <B onClick={() => chaos.flowSuccess('wish')}>flow wish</B>
        <B onClick={() => chaos.saveRun()}>save run</B>
        <B onClick={() => void chaos.confirmNecessary({ question: 'Burn the Records?', yes: 'BURN', no: 'KEEP' })}>necessary confirm</B>
        {[1, 5, 20].map((x) => (
          <B key={x} onClick={() => chaos.dev.setTimeScale(x)}>
            time x{x}
          </B>
        ))}
      </div>
    </Panel>
  );
}

function Targets() {
  return (
    <Panel title="Trollable controls and DOM targets">
      <FakeButton k="home:hero-cta" label="UNWRAP YOUR SURPRISE" essential />
      <FakeButton k="wishes:send" label="SEND TO SANTA" kind="submit" essential />
      <FakeButton k="shop:checkout" label="RING IT UP" essential partners={['shop:wrap:demo']} />
      <FakeButton k="shop:wrap:demo" label="WRAP IT" />
      <FakeButton k="lab:decor" label="POKE THE TREE" kind="decor" />
      <FakeButton k="finale:claim" label="CLAIM YOUR BLESSING" essential />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        <div data-chaos-coverable="home:playbill" style={{ ...box, width: 180 }}>
          coverable: home:playbill
        </div>
        <div data-chaos-coverable="lab:frame" style={{ ...box, width: 180 }}>
          coverable: lab:frame
        </div>
        <div data-elf-perch="advent:door-7" style={{ ...box, width: 180 }}>
          elf perch: advent:door-7
        </div>
        <label style={box}>
          field <input type="text" className="border border-cocoa" />
        </label>
        <label style={box}>
          radio <input type="radio" name="r" /> <input type="radio" name="r" />
        </label>
      </div>
    </Panel>
  );
}

function Lab() {
  useChaosEngine({ ambient: opt('ambient'), opening: opt('opening'), entryScripts: opt('entry'), hashRouting: opt('hash') });
  useEffect(() => {
    const s = Number(params.get('scale'));
    if (s > 0) chaos.dev.setTimeScale(s);
  }, []);
  return (
    <>
      <Controls />
      <Targets />
      <StatePanels />
    </>
  );
}

mountGallery('Annoyance Engine lab', <Section title="Live engine state">{<Lab />}</Section>);
