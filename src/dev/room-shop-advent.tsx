import { useMemo, useState, type ReactNode } from 'react';
import { DevLog } from './devlog';
import { mountGallery, Section } from './GalleryShell';
import { ShopView } from '../rooms/shop/ShopView';
import { createMockShopServices } from '../rooms/shop/services';
import { AdventView } from '../rooms/advent/AdventView';
import { createMockAdventServices } from '../rooms/advent/services';
import { type DoorNumber } from '../data/copy/advent';
import type { ProductId, ShelfId } from '../data/copy/products';
import type { SoldOutState } from '../data/copy/shop';

/*
 * Gallery: Chapter IV (Emporium) and Chapter VI (Advent).
 * URL params: ?only=shop|advent  ?layout=desktop|mobile  ?nolog=1  plus the shell's ?rage= ?reduced=1.
 */

const params = new URLSearchParams(location.search);
const ONLY = params.get('only');
const L = params.get('layout');
const LAYOUT: 'auto' | 'desktop' | 'mobile' = L === 'desktop' || L === 'mobile' ? L : 'auto';
const NOLOG = params.get('nolog') === '1';

function Toggles({ children }: { children: ReactNode }) {
  return (
    <div className="font-sans" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', margin: '0 0 12px', fontSize: 14 }} data-gallery-toggles="">
      {children}
    </div>
  );
}
function Check({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', border: '1.5px solid var(--color-cocoa)', padding: '4px 10px', background: 'var(--color-snow)' }}>
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  );
}

function ShopGallery() {
  const services = useMemo(() => createMockShopServices(), []);
  const [soldOut, setSoldOut] = useState<SoldOutState>('pasted');
  const [flip, setFlip] = useState(false);
  const [hop, setHop] = useState(false);
  const [lie, setLie] = useState(false);
  const [jam, setJam] = useState(false);
  const hopSpec: { id: ProductId; toShelf: ShelfId } | null = hop ? { id: 'patience', toShelf: 3 } : null;
  return (
    <Section title="IV. Tinsel and Sons Toy Emporium">
      <Toggles>
        <span>Banner</span>
        {(['pasted', 'peeling', 'off'] as const).map((s) => (
          <label key={s}>
            <input type="radio" name="so" checked={soldOut === s} onChange={() => setSoldOut(s)} /> {s}
          </label>
        ))}
        <Check label="tags flipped" on={flip} set={setFlip} />
        <Check label="item hops (Patience to shelf 3)" on={hop} set={setHop} />
        <Check label="count lie" on={lie} set={setLie} />
        <Check label="drawer jam (once)" on={jam} set={setJam} />
      </Toggles>
      <div style={{ border: '2px solid var(--color-cocoa)' }}>
        <ShopView services={services} layout={LAYOUT} soldOut={soldOut} tagsFlipped={flip} hop={hopSpec} countLie={lie ? '404' : null} drawerJam={jam} />
      </div>
    </Section>
  );
}

function AdventGallery() {
  const services = useMemo(() => createMockAdventServices(), []);
  const [stuck, setStuck] = useState(true);
  const [padlock, setPadlock] = useState(true);
  const [swap, setSwap] = useState(false);
  const [lie, setLie] = useState(false);
  const stuckDoors: DoorNumber[] = stuck ? [2, 5] : [];
  return (
    <Section title="VI. The Workshop Advent Calendar">
      <Toggles>
        <Check label="stuck doors (2, 5)" on={stuck} set={setStuck} />
        <Check label="padlock door (9)" on={padlock} set={setPadlock} />
        <Check label="numbers moved (3 and 8)" on={swap} set={setSwap} />
        <Check label="plaque lies" on={lie} set={setLie} />
        <button type="button" onClick={() => { sessionStorage.removeItem('merrychaos:dev:advent'); location.reload(); }}>
          close all doors
        </button>
      </Toggles>
      <div style={{ border: '2px solid var(--color-cocoa)' }}>
        <AdventView services={services} layout={LAYOUT} stuckDoors={stuckDoors} padlockDoor={padlock ? 9 : null} numberSwap={swap ? { a: 3, b: 8 } : null} plaqueLying={lie} />
      </div>
    </Section>
  );
}

function Gallery() {
  return (
    <>
      {ONLY === 'advent' ? null : <ShopGallery />}
      {ONLY === 'shop' ? null : <AdventGallery />}
      {NOLOG ? null : <DevLog />}
    </>
  );
}

mountGallery('Rooms IV and VI: Emporium, Advent', <Gallery />);
