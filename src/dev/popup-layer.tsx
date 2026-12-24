import { createRoot } from 'react-dom/client';
import '../index.css';
import { chaos } from '../core/engine';
import { PopupLayer } from '../popups/PopupLayer';

/* Popup layer lab (popup-layer owner): the real layer on the real engine with a stand-in page and dock. */
chaos.start({ ambient: false, opening: false, entryScripts: false, hashRouting: false });
(window as unknown as { __chaos: typeof chaos }).__chaos = chaos;

const EVENTS = ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16', 'P17'];

function Lab() {
  return (
    <>
      <header data-sheet-inert style={{ padding: 12, borderBottom: '2px solid var(--color-cocoa)', minHeight: 60 }}>
        <strong>Popup layer lab</strong> (header)
      </header>
      <main data-sheet-inert style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 6, alignContent: 'flex-start', minHeight: '60vh' }}>
        {EVENTS.map((id) => (
          <button key={id} data-chaos-safe="" onClick={() => void chaos.dev.fire(id as never)}>{id}</button>
        ))}
        {(['S1', 'S2', 'S3', 'S4', 'S5'] as const).map((s) => (
          <button key={s} data-chaos-safe="" onClick={() => void chaos.dev.fireSequence(s)}>{s}</button>
        ))}
      </main>
      <div data-dock style={{ position: 'fixed', left: 0, right: 0, bottom: 0, height: 88, zIndex: 90, background: '#2b1b12', color: 'var(--color-snow)', display: 'flex', gap: 8, padding: 8 }}>
        <button data-chaos-safe="" onClick={() => chaos.reset()}>RESET CHAOS</button>
        <button data-chaos-safe="" onClick={() => chaos.toggleMute()}>MUTE</button>
        <div data-dock-perch style={{ marginLeft: 'auto', width: 200, height: 30, alignSelf: 'flex-start', marginTop: -30 }} />
      </div>
      <PopupLayer />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Lab />);
