import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { mountGallery, Row, Section, Specimen, type Ground } from './GalleryShell';
import { AdventCard } from '../popups/objects/AdventCard';
import { Bauble } from '../popups/objects/Bauble';
import { CallingCard } from '../popups/objects/CallingCard';
import { Complaint } from '../popups/objects/Complaint';
import { CookieTin } from '../popups/objects/CookieTin';
import { CoverSign } from '../popups/objects/CoverSign';
import { Letter } from '../popups/objects/Letter';
import { LoveLetter } from '../popups/objects/LoveLetter';
import { PressJam, type PressProgressView } from '../popups/objects/PressJam';
import { Telegram } from '../popups/objects/Telegram';
import { WantedPoster } from '../popups/objects/WantedPoster';

const noop = () => {};

function Replay({ label, ground, children }: { label: string; ground?: Ground; children: (n: number) => ReactNode }) {
  const [n, setN] = useState(0);
  const [show, setShow] = useState(true);
  return (
    <Specimen label={label} ground={ground}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <button data-chaos-safe="" onClick={() => setN((v) => v + 1)} style={{ font: '12px monospace', padding: '2px 8px', border: '1px solid #2B1B12', background: '#FBF6EA', color: '#2B1B12' }}>
          replay
        </button>
        <button data-chaos-safe="" onClick={() => setShow((s) => !s)} style={{ font: '12px monospace', padding: '2px 8px', border: '1px solid #2B1B12', background: '#FBF6EA', color: '#2B1B12' }}>
          toggle (exit)
        </button>
      </div>
      <div style={{ minHeight: 120, paddingBottom: 30 }}>
        <AnimatePresence mode="wait">{show ? <div key={n}>{children(n)}</div> : null}</AnimatePresence>
      </div>
    </Specimen>
  );
}

function PressDemo({ nonce }: { nonce: number }) {
  const [p, setP] = useState<PressProgressView>({ value: 0, phase: 'climb', line: 'Inking the platen...', hangElapsedMs: 0 });
  useEffect(() => {
    const t0 = performance.now();
    const iv = window.setInterval(() => {
      const t = performance.now() - t0;
      if (t < 2500) setP({ value: Math.min(98, Math.round(t / 25)), phase: 'climb', line: 'Inking the platen...', hangElapsedMs: 0 });
      else if (t < 9500) setP({ value: 99, phase: 'hang', line: 'Almost there. Stay calm.', hangElapsedMs: t - 2500 });
      else setP({ value: 100, phase: 'done', line: 'Printed.', hangElapsedMs: 7000 });
    }, 100);
    return () => window.clearInterval(iv);
  }, [nonce]);
  return <PressJam id={`press-${nonce}`} title="Printing your Christmas (2.4 GB)" task="DOWNLOADING CHRISTMAS SPIRIT" progress={p} onClose={noop} />;
}

function Gallery() {
  const dark: Ground = 'night';
  const only = new URLSearchParams(location.search).get('only');
  const sections = (
    <>
      <Section title="Press jam (climb, hang at 99, printed)">
        <Row>
          <Replay label="press / ivory">{(n) => <PressDemo nonce={n} />}</Replay>
          <Replay label="press / night" ground={dark}>{(n) => <PressDemo nonce={n + 100} />}</Replay>
        </Row>
      </Section>
      <Section title="Complaint">
        <Row>
          <Replay label="rating, answered">
            {(n) => <Complaint id={`c${n}`} mode="rating" question="Rate the popup you just closed." reply={{ text: 'Thank you. Your rating has been gift-wrapped and ignored.', tinsel: 'One bauble? It had a family.' }} onClose={noop} onAction={noop} />}
          </Replay>
          <Replay label="options" ground={dark}>
            {(n) => <Complaint id={`o${n}`} mode="options" question="What was wrong with it?" options={[{ value: 'a', label: 'THEY KEEP APPEARING' }, { value: 'b', label: 'TOO FESTIVE' }, { value: 'c', label: 'NOT FESTIVE ENOUGH' }]} onClose={noop} onAction={noop} />}
          </Replay>
        </Row>
      </Section>
      <Section title="Letter and telegram">
        <Row>
          <Replay label="letter">
            {(n) => <Letter id={`l${n}`} title="Before you go:" body={<p>You have been on the nice list for eleven minutes. Do not make me revise it.</p>} actions={[{ value: 'ok', label: 'UNDERSTOOD', tone: 'solid' }]} onClose={noop} onAction={noop} />}
          </Replay>
          <Replay label="telegram" ground={dark}>
            {(n) => <Telegram id={`t${n}`} strips={['TINSEL HAS TOUCHED THE PAGE STOP', 'PLEASE DO NOT PANIC STOP', 'WE ARE PANICKING STOP']} onClose={noop} onAction={noop} />}
          </Replay>
        </Row>
      </Section>
      <Section title="Love letter (stages 1, 2, 3)">
        <Row>
          {([1, 2, 3] as const).map((s) => (
            <Replay key={s} label={`love stage ${s}`} ground={s === 2 ? dark : undefined}>
              {(n) => <LoveLetter id={`love${s}${n}`} stage={s} onClose={noop} onAction={noop} />}
            </Replay>
          ))}
        </Row>
      </Section>
      <Section title="Cover sign, bauble, advent">
        <Row>
          <Replay label="cover 200x90">{(n) => <div style={{ paddingTop: 40 }}><CoverSign id={`cv${n}`} onClose={noop} /></div>}</Replay>
          <Replay label="cover OUT TO LUNCH" ground={dark}>{(n) => <div style={{ paddingTop: 40 }}><CoverSign id={`cw${n}`} text="OUT TO LUNCH" target={{ x: 0, y: 0, width: 260, height: 120 }} onClose={noop} /></div>}</Replay>
          <Replay label="baubles">
            {(n) => (
              <div style={{ display: 'flex', gap: 8 }}>
                <Bauble id={`b1${n}`} colour="red" label="One down." onClose={noop} />
                <Bauble id={`b2${n}`} colour="gold" label="Two down." dropDelayMs={450} onClose={noop} />
                <Bauble id={`b3${n}`} colour="forest" label="Three." dropDelayMs={900} onClose={noop} />
              </div>
            )}
          </Replay>
          <Replay label="advent">
            {(n) => <AdventCard id={`ad${n}`} door={12} actions={[{ value: 'ok', label: 'LOVELY', tone: 'solid' }]} onClose={noop} onAction={noop}><p>Why did the elf get sent to the principal? He kept pulling Santa's sleigh.</p></AdventCard>}
          </Replay>
        </Row>
      </Section>
      <Section title="Cookie tin">
        <Row>
          <Replay label="tin">{(n) => <CookieTin id={`tin${n}`} onStorageNote={noop} onClose={noop} onAction={noop} />}</Replay>
          <Replay label="tin / night" ground={dark}>{(n) => <CookieTin id={`tn${n}`} onStorageNote={noop} onClose={noop} onAction={noop} />}</Replay>
          <Replay label="tin chip" ground={dark}>{(n) => <CookieTin id={`tc${n}`} chip onStorageNote={noop} onClose={noop} />}</Replay>
        </Row>
      </Section>
      <Section title="Calling card (stages 1 to 3, interrupted, fine)">
        <Row>
          {([1, 2, 3] as const).map((s) => (
            <Replay key={s} label={`stage ${s}`}>{(n) => <div style={{ paddingTop: 30, paddingBottom: 50 }}><CallingCard id={`cc${s}${n}`} stage={s} onClose={noop} /></div>}</Replay>
          ))}
          <Replay label="interrupted, fine" ground={dark}>{(n) => <div style={{ paddingTop: 30, paddingBottom: 50 }}><CallingCard id={`ci${n}`} stage={3} interrupted fine onClose={noop} /></div>}</Replay>
        </Row>
      </Section>
      <Section title="Wanted (S3 blame the elf)">
        <Row>
          <Replay label="wanted">{(n) => <WantedPoster id={`w${n}`} onClose={noop} />}</Replay>
        </Row>
      </Section>
    </>
  );
  if (only === null) return sections;
  const kids = (sections.props.children as ReactNode[]).filter((_, i) => String(i) === only);
  return <>{kids}</>;
}

mountGallery('popups-b', <Gallery />);
