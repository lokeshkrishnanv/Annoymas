import '../index.css';
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ArtDefs } from '../art/ArtDefs';

/*
 * Dev-only gallery shell (never part of the production bundle: only index.html is a build input).
 * Usage, in src/dev/<name>.tsx:
 *   import { mountGallery, Specimen } from './GalleryShell';
 *   mountGallery('Cast', <><Specimen label="Tinsel, smug"><Tinsel mood="smug" /></Specimen></>);
 * and a matching dev/<name>.html that loads /src/dev/<name>.tsx (copy dev/_template.html).
 *
 * URL params: ?rage=0..5 sets data-rage-level, ?reduced=1 sets reduce-motion, ?ground=night|pine|walnut|velvet|ivory.
 */

export const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=IM+Fell+French+Canon:ital@0;1&family=IM+Fell+French+Canon+SC&family=Libre+Franklin:wght@400..800&family=Pinyon+Script&family=Shantell+Sans:wght,BNCE@400..800,0..100&family=Special+Elite&family=Ultra&display=swap';

function ensureFonts() {
  if (document.querySelector('link[data-np-fonts]')) return;
  const pre1 = document.createElement('link');
  pre1.rel = 'preconnect';
  pre1.href = 'https://fonts.googleapis.com';
  const pre2 = document.createElement('link');
  pre2.rel = 'preconnect';
  pre2.href = 'https://fonts.gstatic.com';
  pre2.crossOrigin = '';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = FONT_HREF;
  css.dataset.npFonts = '1';
  document.head.append(pre1, pre2, css);
}

const GROUNDS: Record<string, string> = {
  ivory: 'var(--color-ivory)',
  snow: 'var(--color-snow)',
  night: 'var(--color-night)',
  pine: 'var(--color-pine)',
  walnut: 'var(--color-walnut)',
  velvet: 'var(--color-velvet-lo)',
  umber: 'var(--color-umber)',
  forest: 'var(--color-forest)',
};

export type Ground = keyof typeof GROUNDS;

function applyParams() {
  const p = new URLSearchParams(location.search);
  const rage = p.get('rage');
  if (rage) document.documentElement.dataset.rageLevel = rage;
  if (p.get('reduced') === '1') document.documentElement.classList.add('reduce-motion');
  const g = p.get('ground');
  if (g && GROUNDS[g]) document.body.style.background = `${GROUNDS[g]} var(--grain-light)`;
}

export function Specimen({
  label,
  ground,
  children,
  width,
  minHeight,
  className,
}: {
  label: string;
  ground?: Ground;
  children: ReactNode;
  width?: number | string;
  minHeight?: number | string;
  className?: string;
}) {
  const dark = ground && !['ivory', 'snow'].includes(ground);
  return (
    <figure
      className={className}
      data-specimen={label}
      style={{ margin: 0, width, display: 'flex', flexDirection: 'column', gap: 8 }}
    >
      <div
        className={dark ? 'on-dark' : undefined}
        style={{
          background: ground ? `${GROUNDS[ground]} ${dark ? 'var(--grain-light)' : 'var(--grain)'}` : undefined,
          border: '1.5px solid var(--color-cocoa)',
          padding: 16,
          minHeight,
          display: 'grid',
          placeItems: 'center',
          position: 'relative',
        }}
      >
        {children}
      </div>
      <figcaption className="font-fell-sc" style={{ fontSize: 14, letterSpacing: '0.04em', color: 'var(--color-walnut)' }}>
        {label}
      </figcaption>
    </figure>
  );
}

export function Row({ children, gap = 24 }: { children: ReactNode; gap?: number }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap, alignItems: 'flex-start' }}>{children}</div>;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 className="font-fell" style={{ fontSize: 30, margin: '0 0 16px', borderBottom: '2px solid var(--color-cocoa)', paddingBottom: 6 }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function mountGallery(title: string, node: ReactNode) {
  ensureFonts();
  applyParams();
  document.title = `${title} · dev gallery`;
  const root = document.getElementById('root');
  if (!root) throw new Error('missing #root');
  createRoot(root).render(
    <StrictMode>
      <ArtDefs />
      <main style={{ padding: '32px clamp(16px, 4vw, 48px)', maxWidth: 1600, margin: '0 auto' }}>
        <h1 className="font-fell" style={{ fontStyle: 'italic', fontSize: 48, margin: '0 0 24px' }}>
          {title}
        </h1>
        {node}
      </main>
    </StrictMode>,
  );
}
