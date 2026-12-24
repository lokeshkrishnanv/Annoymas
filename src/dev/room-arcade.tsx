import { useState, type ReactNode } from 'react';
import { DevLog, devLog } from './devlog';
import { mountGallery, Section, Row } from './GalleryShell';
import { Control } from '../rooms/kit';
import type { GameId, GameProgressView } from '../games/types';
import { ARCADE_CABINETS } from '../data/copy/arcade';
import { ArcadeView, CabinetFrame, ResultTicket, StickyNote, TypedCard } from '../rooms/arcade';

/*
 * Gallery: Chapter III room (Tinsel's Penny Arcade) and the play-view frame.
 * URL params: ?only=room|play|cards  ?play=chimney|switchboard|vise  plus the shell's ?rage= ?reduced=1.
 */
const params = new URLSearchParams(location.search);
const ONLY = params.get('only');
const PLAY = params.get('play') as GameId | null;
const NOLOG = params.get('nolog') === '1';

function Check({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', border: '1.5px solid var(--color-cocoa)', padding: '4px 10px', background: 'var(--color-snow)', fontSize: 14 }}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

const INSERT: GameProgressView = { value: 99, phase: 'hang', line: 'The cookie is stuck in the slot.', hangElapsedMs: 12300 };

function Placeholder({ label }: { label: string }) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: 'var(--color-night)', color: 'var(--color-gold-hi)', font: '16px var(--font-typed)', textAlign: 'center' }}>
      {label}
    </div>
  );
}

function PlayDemo({ id }: { id: GameId }) {
  const c = ARCADE_CABINETS[id];
  const [swap, setSwap] = useState<string | null>(null);
  return (
    <CabinetFrame
      variant={id}
      title={c.title}
      titleSwap={swap}
      window={<Placeholder label={`${c.title}\nGAME WINDOW`} />}
      faceHud={<span style={{ font: '14px var(--font-typed)', color: 'var(--color-gold-hi)' }}>0042</span>}
      controls={
        <Control trollKey={`dev:arc:${id}:go`} kind="secondary" variant="plate" label="Press" action={() => setSwap(swap ? null : c.swappedTitle)}>
          PRESS
        </Control>
      }
      instructions={
        <TypedCard heading="ROUND 2 OF 5" note={<StickyNote>Click the loudest one. Trust me.</StickyNote>}>
          Catch the present in the sack. Arrow keys move the sack.
        </TypedCard>
      }
      onStepAway={() => devLog.push(`stepAway(${id})`)}
      ticket={
        <ResultTicket
          heading={`${c.title} · OFFICIAL REPORT`}
          fields={[['SCORE', 120], ['TIME', '0:42']]}
          rankTitle="Gift Goalkeeper"
          verdict="ACCEPTABLE"
          prizeLine="PRIZE: ONE (1) DRAWING OF A PRIZE"
          actions={<span style={{ font: '14px var(--font-sans)' }}>[INSERT ANOTHER COOKIE]</span>}
        />
      }
    />
  );
}

function RoomDemo() {
  const [burnt, setBurnt] = useState(0);
  const [ooo, setOoo] = useState(false);
  const [swap, setSwap] = useState(false);
  const [rej, setRej] = useState(false);
  const [ins, setIns] = useState(false);
  const [tin, setTin] = useState(false);
  const [mode, setMode] = useState<'room' | 'play'>('room');
  const [active, setActive] = useState<GameId>('chimney');
  const [empty, setEmpty] = useState(false);
  return (
    <>
      <div className="font-sans" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, margin: '0 0 12px', alignItems: 'center' }} data-gallery-toggles="">
        <label style={{ fontSize: 14 }}>
          Burnt bulbs {burnt}
          <input type="range" min={0} max={5} value={burnt} onChange={(e) => setBurnt(+e.target.value)} />
        </label>
        <Check label="OUT OF ORDER" on={ooo} set={setOoo} />
        <Check label="Name swap" on={swap} set={setSwap} />
        <Check label="Coin rejected" on={rej} set={setRej} />
        <Check label="Inserting (L13)" on={ins} set={setIns} />
        <Check label="Tinsel 999,999" on={tin} set={setTin} />
        <Check label="Empty scores" on={empty} set={setEmpty} />
      </div>
      <ArcadeView
        mode={mode}
        activeGame={active}
        renderGame={(id) => <PlayDemo id={id} />}
        onInsertCoin={(id) => {
          setActive(id);
          setMode('play');
        }}
        burntBulbs={burnt}
        bulbsOutOfOrder={ooo}
        nameSwap={{ chimney: swap, switchboard: swap, vise: swap }}
        coinRejected={{ chimney: rej }}
        inserting={ins ? { switchboard: INSERT } : undefined}
        highScores={empty ? [] : [{ name: 'MAEVE', score: 4200 }, { name: 'OLU', score: 3100 }, { name: 'KIT', score: 900 }]}
        tinselScorePinned={tin}
      />
      {mode === 'play' ? (
        <p style={{ marginTop: 12 }}>
          <button type="button" onClick={() => setMode('room')}>Back to the room</button>
        </p>
      ) : null}
    </>
  );
}

function Cards(): ReactNode {
  return (
    <Row>
      <TypedCard heading="ROUND 1 OF 5">Click the green lamp. Typed cards tell the truth.</TypedCard>
      <TypedCard heading="ROUND 2 OF 5" note={<StickyNote>Actually click the red one.</StickyNote>}>
        Click the green lamp.
      </TypedCard>
      <ResultTicket
        heading="THE WRAPPING VISE · OFFICIAL REPORT"
        fields={[['GIFTS WRAPPED', 3], ['TIME', '1:12']]}
        rankTitle="Ribbon Cutter"
        verdict="REJECTED"
        won={false}
        actions={<span style={{ font: '14px var(--font-sans)' }}>[INSERT ANOTHER COOKIE]</span>}
      />
    </Row>
  );
}

mountGallery(
  'Room III · Penny Arcade',
  <>
    {!ONLY || ONLY === 'room' ? (
      <Section title="The room (toggles; click a coin key to enter play)">
        <RoomDemo />
      </Section>
    ) : null}
    {!ONLY || ONLY === 'play' ? (
      <Section title="Play frames">
        {(PLAY ? [PLAY] : (['chimney', 'switchboard', 'vise'] as GameId[])).map((id) => (
          <div key={id} style={{ marginBottom: 32 }}>
            <PlayDemo id={id} />
          </div>
        ))}
      </Section>
    ) : null}
    {!ONLY || ONLY === 'cards' ? (
      <Section title="Typed card, sticky note, ticket">
        <Cards />
      </Section>
    ) : null}
    {NOLOG ? null : <DevLog />}
  </>,
);
