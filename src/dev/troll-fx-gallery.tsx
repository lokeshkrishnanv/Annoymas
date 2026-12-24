import { useEffect, useState } from 'react';
import { ControlRendererContext, Control } from '../rooms/kit';
import { chaos } from '../core/engine';
import { HERO } from '../data/copy/buttons';
import { ElfLayer } from '../elf/ElfLayer';
import { EffectsLayer } from '../effects/EffectsLayer';
import { ProofMarksLayer } from '../effects/ProofMarksLayer';
import { trollControlRenderer } from '../ui/trollRenderer';
import { Row, Section, mountGallery } from './GalleryShell';
import { Icon } from '../art/Icon';

/*
 * Gallery for troll-elf-effects: every Control variant through the engine renderer, with buttons that fire
 * individual trolls on demand (dev hooks) so each visual can be seen and screenshotted.
 */

const TROLLS = ['B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B08', 'B09', 'B10', 'B11', 'V03', 'V04', 'V09', 'V10', 'V11', 'V14', 'V01', 'V02'];

function Gallery() {
  const [hits, setHits] = useState(0);
  const [key, setKey] = useState('dev:target');
  useEffect(() => chaos.start({ ambient: false, opening: false, entryScripts: false, hashRouting: false }), []);
  const hit = () => setHits((n) => n + 1);
  return (
    <ControlRendererContext.Provider value={trollControlRenderer}>
      <div data-dodge-bounds="" style={{ position: 'relative', padding: 8 }}>
        <p className="font-sans" data-testid="hits">hits: {hits}</p>
        <Section title="Hero ladder (home:hero-cta)">
          <Row>
            <Control trollKey="home:hero-cta" kind="cta" essential variant="ticket" look={{ variant: 'red', size: 'lg' }} label={HERO.ariaLabel} action={hit}>
              {HERO.printed}
            </Control>
          </Row>
        </Section>
        <Section title="Variants">
          <Row>
            <Control trollKey="dev:target" kind="cta" variant="ticket" look={{ variant: 'forest' }} label="Send to Santa" partners={['dev:stamp']} action={hit} />
            <Control trollKey="wishes:send" kind="submit" variant="ticket" look={{ variant: 'red' }} label="Send to Santa" action={hit} />
            <Control trollKey="dev:stamp" kind="secondary" variant="stamp" look={{ variant: 'solid', tone: 'red' }} label="Verify" action={hit} />
            <Control trollKey="dev:key" kind="secondary" variant="key" look={{ tone: 'cocoa' }} label="Cancel" action={hit} />
            <Control trollKey="dev:enamel" kind="game-menu" variant="enamel" look={{ colour: 'red', slip: 'INSERT ONE COOKIE', icon: 'play' }} label="Play Chimney Drop" action={hit} />
            <Control trollKey="dev:plate" kind="secondary" variant="plate" label="Burn the records" action={hit} />
            <Control trollKey="dev:sign" kind="nav" variant="sign" look={{ arrow: 'right' }} label="Go to the arcade" action={hit} />
            <Control trollKey="dev:tag" kind="secondary" variant="tag" label="Pull the rope" action={hit} />
            <Control trollKey="dev:link" kind="nav" variant="link" label="A note on storage" action={hit} />
            <Control trollKey="dev:safe" kind="nav" variant="stamp" safe label="Safe stamp" action={hit} />
            <Control trollKey="dev:bare" kind="nav" variant="link" look={{ bare: true }} label="Bare chapter" action={hit}>
              <span style={{ display: 'inline-flex', gap: 6 }}>
                <Icon name="tree" size={18} /> Bare chapter
              </span>
            </Control>
          </Row>
        </Section>
        <Section title="Fire a troll on the key below">
          <Row>
            <input aria-label="troll key" value={key} onChange={(e) => setKey(e.target.value)} />
            {TROLLS.map((t) => (
              <button key={t} type="button" data-chaos-safe="" onClick={() => void chaos.dev.fire(t, key)} style={{ padding: '6px 10px', border: '1px solid #2B1B12' }}>
                {t}
              </button>
            ))}
            <button type="button" data-chaos-safe="" onClick={() => chaos.dev.rageTo(70)}>rage 70</button>
            <button type="button" data-chaos-safe="" onClick={() => chaos.reset()}>reset</button>
            <button type="button" data-chaos-safe="" onClick={() => chaos.elfSay('Hello, I am Tinsel and I have notes.', { force: true })}>say</button>
          </Row>
        </Section>
        <div style={{ position: 'relative', minHeight: 360, marginTop: 24 }}>
          <h2 data-proof-slot="1" className="font-fell" style={{ fontSize: 40, margin: 0 }}>Merry Chaos headline</h2>
          <p data-proof-slot="2" data-chaos-coverable="dev-cover" className="font-fell" style={{ width: 360 }}>A paragraph the garland may cover. Paper stays paper.</p>
          <p data-proof-slot="3" className="font-fell">Third anchor line</p>
          <p data-proof-slot="4" className="font-fell">Fourth anchor line</p>
          <p data-proof-slot="5" className="font-fell">Fifth anchor line</p>
          <p data-proof-slot="6" className="font-fell">Sixth anchor line</p>
          <p data-proof-slot="7" className="font-fell">Seventh anchor line</p>
          <p data-proof-slot="8" className="font-fell">Eighth anchor line</p>
          <div data-elf-perch="dev-card" style={{ width: 200, height: 80, background: '#EBD7B1', border: '2px solid #2B1B12', marginTop: 24 }}>perch</div>
          <ProofMarksLayer />
        </div>
      </div>
      <ElfLayer />
      <EffectsLayer />
    </ControlRendererContext.Provider>
  );
}

mountGallery('Troll, elf and effects', <Gallery />);
