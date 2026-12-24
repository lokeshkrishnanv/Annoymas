import { useMemo, useState } from 'react';
import { mountGallery, Section } from './GalleryShell';
import { DevLog } from './devlog';
import { createMockGameEvents } from './mockGame';
import { ChimneyDropGame, type ChimneyDevHandle } from '../games/chimney/ChimneyDropGame';

declare global {
  interface Window {
    __chimney?: ChimneyDevHandle | null;
  }
}

function Gallery() {
  const events = useMemo(() => createMockGameEvents(), []);
  const q = new URLSearchParams(location.search);
  const [loss, setLoss] = useState(Number(q.get('loss') ?? 0));
  const seed = q.get('seed') ? Number(q.get('seed')) : undefined;
  const scale = q.get('scale') ? Number(q.get('scale')) : undefined;
  return (
    <>
      <Section title="The Chimney Drop (default cabinet layout)">
        <p style={{ margin: '0 0 8px' }}>
          lossStreak: {[0, 1, 2, 3].map((n) => (
            <button key={n} type="button" onClick={() => setLoss(n)} style={{ marginInline: 4, fontWeight: n === loss ? 800 : 400 }}>{n}</button>
          ))}
        </p>
        <ChimneyDropGame
          key={loss}
          events={events}
          lossStreak={loss}
          best={90}
          seed={seed}
          devTimeScale={scale}
          onExit={() => events.abort()}
          onDevHandle={(h) => {
            window.__chimney = h;
          }}
        />
      </Section>
      <DevLog />
    </>
  );
}

mountGallery('Chimney Drop', <Gallery />);
