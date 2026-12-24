import { useMemo, useState, type ReactNode } from 'react';
import { DevLog } from './devlog';
import { mountGallery } from './GalleryShell';
import { WishesView } from '../rooms/wishes/WishesView';
import { createMockWishesServices } from '../rooms/wishes/services';
import { OfficeView, type OfficeStage } from '../rooms/office/OfficeView';
import { createMockOfficeServices } from '../rooms/office/services';
import type { InlineLoaderView } from '../rooms/wishes/loader';

/* Gallery for Chapter II (Letters Office) and Chapter V (Santa's Office). Owner: room-wishes-office. */

const params = new URLSearchParams(location.search);

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontFamily: 'var(--font-sans)', fontSize: 13 }}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

function Bar({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', padding: '10px 0 14px' }}>{children}</div>;
}

const HANG: InlineLoaderView = { value: 99, phase: 'hang', line: 'Santa is on page 99 of 100.', hangElapsedMs: 7300, twitch: false };
const CLIMB: InlineLoaderView = { value: 52, phase: 'climb', line: 'Interviewing the reindeer...', hangElapsedMs: 0, twitch: false };

function Gallery() {
  const [room, setRoom] = useState(params.get('room') === 'office' ? 'office' : 'wishes');
  const [fallen, setFallen] = useState(false);
  const [lie, setLie] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const [margin, setMargin] = useState(false);
  const [spat, setSpat] = useState(false);
  const [tube, setTube] = useState(false);
  const [plate, setPlate] = useState(false);
  const [flicker, setFlicker] = useState(false);
  const [voidOn, setVoid] = useState(false);
  const [picky, setPicky] = useState(false);
  const [covered, setCovered] = useState(false);
  const [stage, setStage] = useState<OfficeStage>((params.get('stage') as OfficeStage) || 'form');
  const [hang, setHang] = useState(false);
  const wishesSvc = useMemo(() => createMockWishesServices(), []);
  const officeSvc = useMemo(() => createMockOfficeServices(), []);
  const initialText = params.get('text') ?? '';

  return (
    <div>
      <Bar>
        <button type="button" onClick={() => setRoom('wishes')}>Letters Office</button>
        <button type="button" onClick={() => setRoom('office')}>Santa's Office</button>
      </Bar>
      {room === 'wishes' ? (
        <>
          <Bar>
            <Toggle label="Fallen envelope" on={fallen} set={setFallen} />
            <Toggle label="Ink counter lies" on={lie} set={setLie} />
            <Toggle label="Machine buttons swapped" on={swapped} set={setSwapped} />
            <Toggle label="Margin note" on={margin} set={setMargin} />
            <Toggle label="Spat back" on={spat} set={setSpat} />
            <Toggle label="Tube loader preview" on={tube} set={setTube} />
          </Bar>
          <WishesView
            key={`${margin}${spat}${tube}`}
            services={wishesSvc}
            defaultSignature="The Last Clicker"
            fallenEnvelopeId={fallen ? 'seed-tinsel' : null}
            inkCounterLie={lie}
            machineButtonsSwapped={swapped}
            marginNote={margin}
            spatBack={spat}
            loaderPreview={tube ? HANG : null}
            initialText={initialText || (margin ? 'Dear Santa, i wnat a bike and peace.' : '')}
          />
        </>
      ) : (
        <>
          <Bar>
            <Toggle label="Plate proof-corrected" on={plate} set={setPlate} />
            <Toggle label="Lamp flicker" on={flicker} set={setFlicker} />
            <Toggle label="VOID stamp" on={voidOn} set={setVoid} />
            <Toggle label="Picky message" on={picky} set={setPicky} />
            <Toggle label="FRAME IT covered" on={covered} set={setCovered} />
            <Toggle label="Reading loader at 99%" on={hang} set={setHang} />
            {(['form', 'reading', 'captcha', 'certificate'] as const).map((s) => (
              <button key={s} type="button" onClick={() => setStage(s)}>
                {s}
              </button>
            ))}
          </Bar>
          <OfficeView
            key={stage}
            services={officeSvc}
            defaultName={params.get('name') ?? 'The Last Clicker'}
            plateFixed={plate}
            lampFlicker={flicker}
            stampVoid={voidOn}
            pickyShown={picky}
            frameCovered={covered}
            initialStage={stage}
            loaderPreview={stage === 'reading' ? (hang ? HANG : CLIMB) : null}
          />
        </>
      )}
      <DevLog />
    </div>
  );
}

mountGallery('Rooms: Letters Office and Santa’s Office', <Gallery />);
