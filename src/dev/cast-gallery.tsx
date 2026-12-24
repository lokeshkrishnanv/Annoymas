import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { mountGallery, Row, Section, Specimen, type Ground } from './GalleryShell';
import { Tinsel, TINSEL_MOODS, TINSEL_POSES, type TinselMood, type TinselPeek } from '../art/characters/Tinsel';
import { RudolphBody, RudolphBust } from '../art/characters/Rudolph';
import { Sleigh } from '../art/characters/Sleigh';
import { SANTA_EXPRESSIONS, SantaBust, SantaCameo, SantaFigure, SantaHead, SantaPortrait } from '../art/characters/Santa';

const TESTED: TinselMood[] = ['welcome', 'smug', 'snicker', 'judge', 'shock', 'gleeful', 'sulk', 'asleep', 'bored', 'panic', 'wink', 'point'];
const BODY_POSES = TINSEL_POSES.filter((p) => p !== 'bust');

function Host({ peek, children }: { peek: TinselPeek; children: ReactNode }) {
  // A kraft card standing in for a [data-elf-perch] host; Tinsel sits flush on the named edge.
  const pos: Record<string, CSSProperties> = {
    top: { bottom: '100%', left: '50%', transform: 'translateX(-50%)' },
    bottom: { top: '100%', left: '50%', transform: 'translateX(-50%)' },
    left: { right: '100%', top: '50%', transform: 'translateY(-50%)' },
    right: { left: '100%', top: '50%', transform: 'translateY(-50%)' },
  };
  return (
    <div style={{ padding: 70 }}>
      <div className="bg-kraft" style={{ position: 'relative', width: 120, height: 84, border: '2px solid var(--color-cocoa)', zIndex: 1 }}>
        <span className="font-typed" style={{ position: 'absolute', inset: 8, fontSize: 13 }}>
          PERCH: {peek.toUpperCase()}
        </span>
        <div style={{ position: 'absolute', zIndex: -1, ...pos[peek] }}>{children}</div>
      </div>
    </div>
  );
}

function MoodCycler() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % TINSEL_MOODS.length), 1400);
    return () => clearInterval(t);
  }, []);
  const mood = TINSEL_MOODS[i];
  return (
    <Specimen label={`Mood cycle with squash: ${mood}`}>
      <Tinsel mood={mood} size={130} idle boil />
    </Specimen>
  );
}

function LookTracker({ ground }: { ground?: Ground }) {
  const ref = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.45);
      const d = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, d / 240);
      setLook({ x: (dx / d) * m, y: (dy / d) * m });
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return (
    <div ref={ref}>
      <Specimen label="look follows the pointer" ground={ground}>
        <Row gap={8}>
          <Tinsel mood="smug" size={130} look={look} />
          <Tinsel mood="shock" size={130} look={look} />
          <Tinsel mood="panic" size={130} look={look} />
        </Row>
      </Specimen>
    </div>
  );
}

function SwingDemo() {
  const [n, setN] = useState(1);
  return (
    <Specimen label="hatSwing (click to replay)">
      <button type="button" onClick={() => setN((v) => v + 1)} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}>
        <Tinsel mood="welcome" size={130} hatSwing={n} title="Replay the hat swing" />
      </button>
    </Specimen>
  );
}


function PortraitTracker() {
  const ref = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.4);
      const d = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, d / 300);
      setLook({ x: (dx / d) * m, y: (dy / d) * m });
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return (
    <div ref={ref}>
      <Specimen label="SantaPortrait, eyes follow the pointer" ground="walnut">
        <SantaPortrait look={look} size={300} />
      </Specimen>
    </div>
  );
}

function SantaSections() {
  return (
    <>
      <Section title="Santa: SantaHead, 7 expressions">
        <Row gap={10}>
          {SANTA_EXPRESSIONS.map((e) => (
            <Specimen key={e} label={e}>
              <SantaHead expression={e} size={150} />
            </Specimen>
          ))}
        </Row>
        <div style={{ height: 12 }} />
        <Row gap={10}>
          {SANTA_EXPRESSIONS.map((e) => (
            <Specimen key={e} label={`${e}, 72 px, pine`} ground="pine">
              <SantaHead expression={e} size={72} />
            </Specimen>
          ))}
        </Row>
      </Section>
      <Section title="Santa: appearances">
        <Row gap={10}>
          <Specimen label="SantaBust porthole, weary">
            <SantaBust expression="weary" size={180} />
          </Specimen>
          <Specimen label="porthole, hoho">
            <SantaBust expression="hoho" size={180} />
          </Specimen>
          <Specimen label="porthole, surprised" ground="umber">
            <SantaBust expression="surprised" size={180} />
          </Specimen>
          <Specimen label="bust, reading + magnifier">
            <SantaBust expression="reading" porthole={false} magnifier size={180} />
          </Specimen>
          <Specimen label="bust, asleep" ground="pine">
            <SantaBust expression="asleep" porthole={false} size={180} />
          </Specimen>
        </Row>
        <div style={{ height: 12 }} />
        <Row gap={10}>
          <PortraitTracker />
          <Specimen label="SantaPortrait stern, 120 px (mobile strip)" ground="walnut">
            <SantaPortrait expression="stern" size={150} />
          </Specimen>
          <Specimen label="SantaCameo brass, 120 px">
            <SantaCameo size={120} />
          </Specimen>
          <Specimen label="cameo brass, 56 px (letterhead)">
            <SantaCameo size={56} />
          </Specimen>
          <Specimen label="cameo ink (stamp), red">
            <span style={{ color: 'var(--color-red)' }}>
              <SantaCameo variant="ink" size={120} />
            </span>
          </Specimen>
        </Row>
        <div style={{ height: 12 }} />
        <Row gap={10}>
          <Specimen label="SantaFigure stand, warm">
            <SantaFigure size={320} />
          </Specimen>
          <Specimen label="SantaFigure wave, warm (door 12)" ground="umber">
            <SantaFigure pose="wave" size={320} idle />
          </Specimen>
          <Specimen label="SantaFigure stand, weary, 200 px">
            <SantaFigure expression="weary" size={200} />
          </Specimen>
        </Row>
      </Section>
    </>
  );
}

function MoodGrid({ ground, size }: { ground?: Ground; size: number }) {
  return (
    <Row gap={10}>
      {TINSEL_MOODS.map((m) => (
        <Specimen key={m} label={m} ground={ground}>
          <Tinsel mood={m} size={size} />
        </Specimen>
      ))}
    </Row>
  );
}

mountGallery(
  'The cast',
  <>
    <Section title="Tinsel: 17 moods, 130 px bust (ivory)">
      <MoodGrid size={130} />
    </Section>
    <Section title="Tinsel on pine and velvet (the paper-puppet cut edge)">
      <MoodGrid size={130} ground="pine" />
      <div style={{ height: 12 }} />
      <MoodGrid size={130} ground="velvet" />
    </Section>
    <Section title="Mini, 48 px (no hatching, no freckles, brows 3.6)">
      <MoodGrid size={48} />
      <div style={{ height: 12 }} />
      <MoodGrid size={48} ground="pine" />
    </Section>
    <Section title="Mobile dock, 88 px">
      <Row gap={10}>
        {TINSEL_MOODS.slice(0, 9).map((m) => (
          <Specimen key={m} label={m}>
            <Tinsel mood={m} size={88} />
          </Specimen>
        ))}
      </Row>
    </Section>
    <Section title="Full body, 240 px: the poses">
      <Row gap={10}>
        {BODY_POSES.map((p) => {
          const mood: TinselMood = p === 'wave' ? 'wave' : p === 'phone' ? 'panic' : p === 'up' ? 'celebrate' : p === 'crossed' ? 'sulk' : p === 'point' ? 'point' : 'smug';
          return (
            <Specimen key={p} label={`pose ${p} / ${mood}`}>
              <Tinsel mood={mood} pose={p} size={240} />
            </Specimen>
          );
        })}
      </Row>
    </Section>
    <Section title="Full body, 240 px: every mood with its own arms (pose body)">
      <Row gap={10}>
        {TINSEL_MOODS.map((m) => (
          <Specimen key={m} label={m}>
            <Tinsel mood={m} pose="body" size={240} />
          </Specimen>
        ))}
      </Row>
    </Section>
    <Section title="Full body on pine">
      <Row gap={10}>
        {(['wave', 'celebrate', 'dance', 'panic', 'writing'] as const).map((m) => (
          <Specimen key={m} label={m} ground="pine">
            <Tinsel mood={m} pose="body" size={240} />
          </Specimen>
        ))}
      </Row>
    </Section>
    <Section title="Peeks (head and hands from behind a perch edge)">
      <Row gap={10}>
        {(['top', 'left', 'right', 'bottom'] as const).map((p) => (
          <Specimen key={p} label={`peek ${p}, 56 px`}>
            <Host peek={p}>
              <Tinsel peek={p} mood="smug" size={56} />
            </Host>
          </Specimen>
        ))}
      </Row>
      <div style={{ height: 12 }} />
      <Row gap={10}>
        {(['top', 'left', 'right', 'bottom'] as const).map((p) => (
          <Specimen key={p} label={`peek ${p}, 120 px, pine`} ground="pine">
            <Tinsel peek={p} mood={p === 'top' ? 'snicker' : p === 'left' ? 'wink' : p === 'right' ? 'gleeful' : 'shock'} size={120} />
          </Specimen>
        ))}
      </Row>
      <div style={{ height: 12 }} />
      <Row gap={10}>
        {TESTED.map((m) => (
          <Specimen key={m} label={`${m} peek 48`}>
            <Tinsel peek="top" mood={m} size={48} />
          </Specimen>
        ))}
      </Row>
    </Section>
    <Section title="Motion (reduced motion stops all of it: add ?reduced=1)">
      <Row gap={10}>
        <MoodCycler />
        <Specimen label="boil">
          <Tinsel mood="smug" size={130} boil />
        </Specimen>
        <Specimen label="idle: blink, bell, breath">
          <Tinsel mood="point" size={130} idle />
        </Specimen>
        <Specimen label="talking">
          <Tinsel mood="smug" size={130} talking idle />
        </Specimen>
        <SwingDemo />
        <LookTracker />
      </Row>
    </Section>
    <SantaSections />
    <Section title="Rudolph and the sleighs">
      <Row gap={10}>
        <Specimen label="RudolphBust lit">
          <RudolphBust size={180} />
        </Specimen>
        <Specimen label="unlit, 80 px">
          <RudolphBust size={80} lit={false} />
        </Specimen>
        <Specimen label="gag: disconnected">
          <RudolphBust size={180} gag="disconnected" />
        </Specimen>
        <Specimen label="gag: sleepy">
          <RudolphBust size={180} gag="sleepy" />
        </Specimen>
        <Specimen label="gag: embarrassed">
          <RudolphBust size={180} gag="embarrassed" />
        </Specimen>
        <Specimen label="RudolphBody run cycle, night" ground="pine">
          <RudolphBody size={200} />
        </Specimen>
        <Specimen label="RudolphBody, disconnected">
          <RudolphBody size={160} gag="disconnected" />
        </Specimen>
      </Row>
      <Row gap={10}>
        <Specimen label="Sleigh rod (Home sky)" ground="pine">
          <Sleigh variant="rod" size={220} />
        </Specimen>
        <Specimen label="Sleigh flyby, shadow">
          <Sleigh variant="flyby" size={200} />
        </Specimen>
      </Row>
    </Section>
    <Section title="Prototype scale (213 px, compare with design-judge/tinsel-merge.png)">
      <Row gap={6}>
        {TESTED.map((m) => (
          <div key={m} data-proto={m}>
            <Tinsel mood={m} size={213} />
          </div>
        ))}
      </Row>
    </Section>
  </>,
);
