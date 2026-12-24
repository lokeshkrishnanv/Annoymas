import { AnimatePresence } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { mountGallery, Row, Section, Specimen, type Ground } from './GalleryShell';
import { Broadside, broadsideHeadline } from '../popups/objects/Broadside';
import { Exe, type ExeStage } from '../popups/objects/Exe';
import { FormNP } from '../popups/objects/FormNP';
import { FormStack, type FormStackStage } from '../popups/objects/FormStack';
import { Intermission } from '../popups/objects/Intermission';
import { Medal } from '../popups/objects/Medal';
import { Memo } from '../popups/objects/Memo';
import { Scribble } from '../popups/objects/Scribble';
import { Tag } from '../popups/objects/Tag';
import { Tape } from '../popups/objects/Tape';
import { Permission } from '../popups/objects/a/Permission';
import type { ProgressView } from '../popups/objects/a/types';

/** A replayable slot: mounts the object, the X or an action removes it (playing its exit), Replay remounts it. */
function Slot({ label, ground = 'ivory', minHeight = 300, children }: { label: string; ground?: Ground; minHeight?: number; children: (p: { onClose: () => void; onAction: (v: string) => void; shake: number }) => ReactNode }) {
  const [on, setOn] = useState(true);
  const [run, setRun] = useState(0);
  const [shake, setShake] = useState(0);
  const [last, setLast] = useState('');
  const close = () => setOn(false);
  return (
    <Specimen label={label} ground={ground} minHeight={minHeight} width="min(100%, 560px)">
      <div style={{ minHeight: minHeight - 32, display: 'grid', placeItems: 'center', width: '100%' }}>
        <AnimatePresence>
          {on ? <div key={run}>{children({ onClose: close, onAction: (v) => { setLast(v); close(); }, shake })}</div> : null}
        </AnimatePresence>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="pa-key" onClick={() => { setOn(false); window.setTimeout(() => { setRun((r) => r + 1); setOn(true); }, 700); }}>Replay</button>
        <button className="pa-key" onClick={() => setOn(false)}>Exit</button>
        <button className="pa-key" onClick={() => setShake((s) => s + 1)}>Shake</button>
        <span className="font-typed" style={{ fontSize: 13 }}>{last && `action: ${last}`}</span>
      </div>
    </Specimen>
  );
}

const A = (label: string, value: string, tone?: 'solid' | 'outline') => ({ label, value, tone });

const form = {
  number: 'NP-25',
  subject: 'Confirmation of Intent',
  question: 'Are you *REALLY* sure you want to close this?',
  answers: [{ label: 'Yes, I am sure', value: 'yes' }, { label: 'No, I was not paying attention', value: 'no' }],
  swear: 'I solemnly swear to read what I click.',
  footnote: 'Allow six to eight weeks for processing.',
};

function ExeDemo({ stage }: { stage: ExeStage }) {
  const [p, setP] = useState<ProgressView>({ value: 99, phase: 'hang', line: 'Retrying harder...', hangMs: 7300 });
  void setP;
  return <Slot label={`CHRISTMAS.EXE, stage ${stage}`} minHeight={320}>{({ onClose, onAction, shake }) => <Exe id="e1" stage={stage} progress={p} shake={shake} onClose={onClose} onAction={onAction} />}</Slot>;
}

function StackDemo() {
  const [stage, setStage] = useState<FormStackStage>(1);
  return (
    <Slot label="S2 form stack (use the stage buttons)" minHeight={560}>
      {({ onClose, onAction }) => (
        <div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>{([1, 2, 3, 4] as const).map((s) => <button key={s} className="pa-key" onClick={() => setStage(s)}>Stage {s}</button>)}</div>
          <FormStack id="s2" stage={stage} onClose={onClose} onAction={onAction} />
        </div>
      )}
    </Slot>
  );
}

function Page({ ground }: { ground: Ground }) {
  return (
    <>
      <Section title={`Memo, tape, tag (${ground})`}>
        <Row>
          <Slot label="memo" ground={ground}>{(p) => <Memo id="m1" content={{ title: 'Please do not close this', body: 'Tinsel has been informed. Tinsel is thrilled.', actions: [A('Fine', 'primary'), A('Ask again later', 'secondary')] }} {...p} />}</Slot>
          <Slot label="memo, THE REAL POPUP badge" ground={ground}>{(p) => <Memo id="m2" tilt={1.6} content={{ title: 'The real popup', badge: 'THE REAL POPUP', body: 'The other one is a decoy. Probably.', actions: [A('Take it', 'primary')] }} {...p} />}</Slot>
          <Slot label="tape" ground={ground}>{(p) => <Tape id="t1" content={{ text: 'YOU HAVE 0 UNREAD PRESENTS STOP PLEASE STAND BY STOP' }} {...p} />}</Slot>
          <Slot label="tag" ground={ground} minHeight={440}>{(p) => <Tag id="g1" content={{ title: 'Do not open until you have read this', body: 'It is a tag. It hangs. You may snip it.', actions: [A('Snip', 'snip'), A('Keep', 'keep')] }} {...p} />}</Slot>
          <Slot label="scribble" ground={ground} minHeight={160}>{(p) => <Scribble id="s1" content={{ text: 'still here?' }} onDark={ground !== 'ivory'} {...p} />}</Slot>
          <Slot label="permission" ground={ground} minHeight={220}>{(p) => <Permission id="p1" content={{ request: 'Know your location (for chimney access)' }} {...p} />}</Slot>
        </Row>
      </Section>
      <Section title={`Broadside, exe, forms, medal (${ground})`}>
        <Row>
          <Slot label="broadside" ground={ground} minHeight={520}>{(p) => <Broadside id="b1" content={{ headline: broadsideHeadline('A VERY IMPORTANT CHRISTMAS ANNOUNCEMENT'), message: 'It is Christmas. We thought you should know.', actions: [A('Noted', 'ok')] }} {...p} />}</Slot>
          <ExeDemo stage="error" />
          <ExeDemo stage="retry" />
          <ExeDemo stage="safe-mode" />
          <Slot label="exe, P08 single" ground={ground}>{(p) => <Exe id="e2" content={{ headline: 'Error 0xC00C1E', body: 'Cookie jar not found.', actions: [A('OK', 'ok')] }} {...p} />}</Slot>
          <Slot label="form NP-25" ground={ground} minHeight={520}>{(p) => <FormNP id="f1" content={form} {...p} />}</Slot>
          <Slot label="form, buff" ground={ground} minHeight={520}>{(p) => <FormNP id="f2" paper="buff" content={{ ...form, number: 'NP-7', swear: undefined }} {...p} />}</Slot>
          <StackDemo />
          <Slot label="medal brass" ground={ground} minHeight={160}>{(p) => <Medal id="d1" content={{ title: 'Persistence', description: 'You clicked X nine times.' }} flyTo={() => new DOMRect(20, 20, 30, 20)} {...p} />}</Slot>
          <Slot label="medal tin" ground={ground} minHeight={160}>{(p) => <Medal id="d2" variant="tin" content={{ title: 'Participation', description: 'You were there.' }} {...p} />}</Slot>
        </Row>
      </Section>
    </>
  );
}

function IntermissionFrame() {
  return (
    <Section title="Intermission (framed, transformed so fixed positioning stays inside)">
      <Slot label="intermission" ground="night" minHeight={640}>
        {(p) => (
          <div style={{ position: 'relative', transform: 'translateZ(0)', width: 'min(520px, calc(100vw - 56px))', height: 600, overflow: 'hidden', background: 'var(--color-night)' }}>
            <Intermission id="i1" content={{ title: 'Mandatory snow break', message: 'The film has been paused so the snow can catch up.' }} {...p} />
          </div>
        )}
      </Slot>
    </Section>
  );
}

mountGallery(
  'Popups A: the objects',
  <>
    <Page ground="ivory" />
    <IntermissionFrame />
    <Page ground="night" />
  </>,
);
