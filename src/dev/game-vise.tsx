import { useMemo, useState } from 'react';
import { mountGallery, Section } from './GalleryShell';
import { createMockGameEvents } from './mockGame';
import { DevLog } from './devlog';
import { ViseGame } from '../games/vise/ViseGame';

function Gallery() {
  const [fast, setFast] = useState(false);
  const [n, setN] = useState(0);
  const events = useMemo(() => createMockGameEvents({ fastProgress: fast }), [fast]);
  return (
    <Section title="Cabinet 3: the wrapping vise">
      <label style={{ fontFamily: 'var(--font-sans)', fontSize: 14 }}>
        <input type="checkbox" checked={fast} onChange={(e) => { setFast(e.target.checked); setN((v) => v + 1); }} /> fastProgress
      </label>{' '}
      <button type="button" onClick={() => setN((v) => v + 1)}>remount</button>
      <div style={{ maxWidth: 760, margin: '12px auto' }}>
        <ViseGame key={n} events={events} lossStreak={0}  onExit={() => undefined} />
      </div>
      <DevLog />
    </Section>
  );
}
mountGallery('Game: the wrapping vise', <Gallery />);
