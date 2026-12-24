import { useMemo, useRef, type ReactNode } from 'react';
import type { FormSheet, PopupAction as EngineAction, Popup, ProgressView as EngineProgress } from '../core/engine/types';
import { Broadside } from './objects/Broadside';
import { broadsideHeadline } from './objects/Broadside';
import { Exe } from './objects/Exe';
import { FormNP } from './objects/FormNP';
import { FormStack, S2_COPY } from './objects/FormStack';
import { Intermission } from './objects/Intermission';
import { Medal } from './objects/Medal';
import { Memo } from './objects/Memo';
import { Scribble } from './objects/Scribble';
import { Tag } from './objects/Tag';
import { Tape } from './objects/Tape';
import { Permission } from './objects/a/Permission';
import type { FormContent } from './objects/a/FormSheet';
import type { PopupAction as ObjAction, PopupCue, ProgressView as ObjProgress } from './objects/a/types';
import { AdventCard } from './objects/AdventCard';
import { Bauble } from './objects/Bauble';
import { CallingCard } from './objects/CallingCard';
import { Complaint } from './objects/Complaint';
import { CookieTin } from './objects/CookieTin';
import { CoverSign } from './objects/CoverSign';
import { Letter } from './objects/Letter';
import { LoveLetter } from './objects/LoveLetter';
import { PressJam } from './objects/PressJam';
import { Telegram } from './objects/Telegram';
import { WantedPoster } from './objects/WantedPoster';
import type { PopupBCue, PopupBServices } from './objects/b/services';
import { PopupBServicesContext } from './objects/b/services';
import type { PopupCloseReason } from './objects/b/types';
import { CUE_A, CUE_B } from './cues';
import { usePort } from './port';

const acts = (a: EngineAction[]): ObjAction[] =>
  a.map((x) => ({ label: x.label, value: x.value, tone: x.tone === 'secondary' ? 'outline' : 'solid' }));

const progressOf = (v: EngineProgress | undefined): ObjProgress | undefined =>
  v ? { value: v.value, phase: v.phase === 'complete' ? 'done' : v.phase, line: v.line, hangMs: v.hangElapsedMs } : undefined;

/** Where a medal flies: chapter VII when it is shown, else the Contents ribbon or tab. */
export function medalTarget(): DOMRect | null {
  const pick = (sel: string) => {
    const el = document.querySelector<HTMLElement>(sel);
    const r = el?.getBoundingClientRect();
    return r && r.width > 0 && r.height > 0 ? r : null;
  };
  return pick('[data-ch="leaderboard"]') ?? pick('[data-chrome-target="contents"]');
}

/** Maps one engine popup to its object. Objects never see the engine. */
export function PopupObject({ p, progress }: { p: Popup; progress: Record<string, EngineProgress> }) {
  const port = usePort();
  const id = String(p.id);
  const close = () => port.close(p.id);
  const act = (v: string) => port.act(p.id, v);
  const cueA = (c: PopupCue) => port.sfx(CUE_A[c]);
  // Objects own their hover swaps; the engine mirrors them. Freeze the first options so both never swap twice.
  const firstOptions = useRef<EngineAction[] | null>(null);
  const common = { id, onClose: close, onAction: act, onCue: cueA };

  switch (p.kind) {
    case 'memo':
      return (
        <Memo
          {...common}
          tilt={p.rotation}
          content={{ title: p.title, body: p.body, from: p.header, actions: acts(p.actions), badge: p.pair ? `${p.pair.index + 1} of 2` : undefined }}
        />
      );
    case 'tape':
      return <Tape {...common} content={{ text: p.text }} />;
    case 'tag':
      return <Tag {...common} tilt={p.rotation} content={{ title: p.title, body: p.body ?? undefined, actions: acts(p.actions) }} />;
    case 'broadside':
      return (
        <Broadside
          {...common}
          content={{ headline: broadsideHeadline(p.title), message: p.body, authority: p.byOrder, actions: acts(p.actions) }}
        />
      );
    case 'exe': {
      if (p.exeStage === 'wanted') {
        return (
          <WantedPoster
            id={id}
            onClose={(r: PopupCloseReason) => (r === 'x' ? close() : act('ok'))}
            copy={p.wanted ? { wanted: p.wanted.title, charge: p.wanted.charge, reward: p.wanted.reward, placard: p.wanted.placard } : undefined}
          />
        );
      }
      const stage = p.exeStage === 'retrying' ? 'retry' : p.exeStage === 'safe-mode' ? 'safe-mode' : 'error';
      return (
        <Exe
          {...common}
          stage={stage}
          content={p.exeStage === 'retrying' ? undefined : { title: p.bar, headline: p.headline, body: p.body, lines: p.lines, actions: acts(p.actions) }}
          progress={p.progressId ? progressOf(progress[p.progressId]) : undefined}
        />
      );
    }
    case 'form': {
      const rawStack = p as unknown as { sheets?: unknown; stack?: unknown };
      if (rawStack.sheets || Array.isArray(rawStack.stack) || p.verdict) {
        const raw = p as unknown as { sheets?: FormSheet[] | null; stack?: unknown };
        const sheets: FormSheet[] = raw.sheets ?? (Array.isArray(raw.stack) ? (raw.stack as FormSheet[]) : []);
        const copies = [0, 1, 2].map((i): FormContent => {
          const s = sheets[i];
          if (!s) return S2_COPY.copies[i];
          const live = i === sheets.length - 1 && !p.verdict;
          return {
            number: p.formNo,
            agency: p.agency,
            subject: 'Confirmation of Intent',
            copy: s.label,
            question: s.question,
            answers: live && p.actions.length >= 2 ? p.actions.map((a) => ({ label: a.label, value: a.value })) : [{ label: s.yes, value: 'yes' }, { label: s.no, value: 'no' }],
          };
        }) as [FormContent, FormContent, FormContent];
        const stage = (p.verdict ? 4 : Math.min(3, Math.max(1, sheets.length))) as 1 | 2 | 3 | 4;
        return (
          <FormStack
            {...common}
            stage={stage}
            copies={copies}
            letter={
              p.verdict
                ? { from: p.verdict.letterhead, body: p.verdict.body, signature: p.verdict.signature, stamp: p.verdict.stamp, actions: acts(p.verdict.actions) }
                : undefined
            }
          />
        );
      }
      return (
        <FormNP
          {...common}
          tilt={p.rotation}
          content={{
            number: p.formNo,
            agency: p.agency,
            question: p.question,
            answers: p.actions.map((a) => ({ label: a.label, value: a.value })),
          }}
        />
      );
    }
    case 'medal':
      return (
        <Medal
          {...common}
          variant={p.fake ? 'tin' : 'brass'}
          content={{ title: p.title, description: p.body, kicker: p.header }}
          flyTo={medalTarget}
          onLanded={() => port.sfx('chime')}
        />
      );
    case 'intermission':
      return (
        <Intermission
          {...common}
          from={p.countdownFrom}
          content={{ title: p.title, message: p.body, kicker: p.card }}
          onAction={() => act('skip')}
        />
      );
    case 'scribble': {
      const corner = p.corner === 'tl' ? 'top-left' : p.corner === 'tr' ? 'top-right' : 'bottom-right';
      return <Scribble {...common} corner={corner} ink={p.ink} tilt={p.rotation} content={{ text: p.text }} />;
    }
    case 'permission':
      return (
        <div onPointerOver={(e) => (e.target as HTMLElement).closest('button') && port.hover(p.id, 'block')}>
          <Permission {...common} content={{ request: p.request, domain: p.lead }} swapOnHover />
        </div>
      );
    case 'press': {
      const v = progress[p.progressId];
      return (
        <PressJam
          id={id}
          onClose={(r: PopupCloseReason) => (r === 'stop' ? act('stop') : close())}
          kicker={p.header}
          title={p.title}
          task={p.task}
          progress={{
            value: v?.value ?? 0,
            phase: v ? (v.phase === 'complete' ? 'done' : v.phase) : 'climb',
            line: v?.line ?? '',
            hangElapsedMs: v?.hangElapsedMs ?? 0,
          }}
        />
      );
    }
    case 'complaint': {
      if (!firstOptions.current) firstOptions.current = p.options;
      const rating = p.mode === 'rating';
      return (
        <Complaint
          id={id}
          onClose={close}
          mode={rating ? 'rating' : 'options'}
          question={p.question}
          options={firstOptions.current.map((o) => ({ value: o.value, label: o.label }))}
          reply={p.reply ? { text: p.reply } : null}
          onSwap={() => port.hover(p.id, '5')}
          onAction={(v) => act(v.startsWith('rating:') ? v.slice(7) : v)}
        />
      );
    }
    case 'letter':
      return (
        <Letter
          id={id}
          onClose={close}
          onAction={act}
          letterhead={p.letterhead}
          title={p.title ?? undefined}
          body={p.body}
          signature={p.signature}
          actions={acts(p.actions)}
        />
      );
    case 'love':
      return (
        <LoveLetter
          id={id}
          stage={p.step}
          onClose={(r: PopupCloseReason) => (r === 'action' ? act('goodbye') : close())}
          onAction={act}
        />
      );
    case 'telegram':
      return <Telegram id={id} onClose={close} onAction={act} formNo={p.header} origin={p.received} strips={p.strips} />;
    case 'cover':
      return <CoverSign id={id} onClose={close} text={p.sign} note={p.note} target={{ x: p.target.rect.x, y: p.target.rect.y, width: p.target.rect.w, height: p.target.rect.h }} />;
    case 'tin': {
      const accept = p.actions.find((a) => a.value === 'accept');
      const sadly = p.actions.find((a) => a.value === 'accept-sadly');
      return (
        <CookieTin
          id={id}
          onClose={close}
          onAction={act}
          headline={p.title}
          subline={p.body}
          finePrint={p.fineprint}
          chip={p.chip}
          acceptLabel={accept?.label}
          sadlyLabel={sadly?.label}
          onSwap={() => port.hover(p.id, 'accept')}
          onStorageNote={() => port.openPrivacy()}
        />
      );
    }
    case 'calling-card':
      return (
        <CallingCard
          id={id}
          stage={p.step}
          fine={p.fine}
          interrupted={p.knocks > 0 && p.step === 1}
          seat={() => port.dockPerch()}
          onClose={(r: PopupCloseReason) => (r === 'action' ? act('done') : close())}
        />
      );
    case 'bauble':
      return (
        <Bauble
          id={id}
          colour={p.colour}
          label={p.label}
          dropDelayMs={p.index * 220}
          onClose={(r: PopupCloseReason) => (r === 'pop' ? act('pop') : close())}
        />
      );
    case 'advent':
      return (
        <AdventCard
          id={id}
          onClose={close}
          onAction={act}
          door={p.door}
          title={p.title ?? undefined}
          actions={acts(p.actions)}
        >
          {p.body as ReactNode}
        </AdventCard>
      );
  }
}

/** Provides the B-object sound port for one layer. */
export function useBServices(sfx: (n: string) => void): PopupBServices {
  return useMemo<PopupBServices>(() => ({ sound: (c: PopupBCue) => sfx(CUE_B[c]) }), [sfx]);
}
export { PopupBServicesContext };
