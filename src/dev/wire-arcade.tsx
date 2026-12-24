import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { ArtDefs } from '../art/ArtDefs';
import { chaos, useChaosEngine } from '../core/engine';
import { PopupLayer } from '../popups/PopupLayer';
import { ElfLayer } from '../elf/ElfLayer';
import Route from '../rooms/arcade/Route';

/* Harness for wire-arcade: the real Route with the real engine, popup layer and Tinsel (no shell). Dev only. */
function Harness() {
  useChaosEngine({ ambient: false, opening: false, entryScripts: false, hashRouting: false });
  useEffect(() => {
    (window as unknown as { __chaos: typeof chaos }).__chaos = chaos;
  }, []);
  return (
    <>
      <ArtDefs />
      <main style={{ padding: '64px 16px 0' }}>
        <Route />
      </main>
      <PopupLayer />
      <ElfLayer />
    </>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Harness />
  </StrictMode>,
);
