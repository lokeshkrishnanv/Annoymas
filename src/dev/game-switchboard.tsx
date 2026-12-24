import { useMemo } from 'react';
import { mountGallery, Section } from './GalleryShell';
import { DevLog } from './devlog';
import { createMockGameEvents } from './mockGame';
import { SwitchboardGame } from '../games/switchboard/SwitchboardGame';

function Gallery() {
  const events = useMemo(() => createMockGameEvents(), []);
  const q = new URLSearchParams(location.search);
  return (
    <>
      <Section title="Cabinet 2: The Switchboard of Doom">
        <SwitchboardGame
          events={events}
          lossStreak={Number(q.get('loss') ?? 0)}
         
          easy={q.get('easy') === '1'}
          onExit={() => events.abort()}
        />
      </Section>
      <DevLog />
    </>
  );
}

mountGallery('Switchboard of Doom', <Gallery />);
