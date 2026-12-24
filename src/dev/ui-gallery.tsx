import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../art/Icon';
import { mountGallery, Row, Section, Specimen } from './GalleryShell';
import {
  BrassPlate,
  CloseX,
  EnamelButton,
  HandReveal,
  InkCheckbox,
  InkCounter,
  InkRadio,
  KeyCap,
  KraftTag,
  Manicule,
  ManiculeSelect,
  MuseumLabel,
  Odometer,
  OkStamp,
  Paper,
  ProofCorrection,
  Sheet,
  SplitFlap,
  StampButton,
  TextLink,
  Ticket,
  Typewriter,
  UnderlineField,
  WoodSign,
  useMuseumLabel,
  type CloseXVariant,
  type EnamelColour,
  type KeyCapTone,
  type PaperEdge,
  type PaperStock,
  type StampTone,
  type TicketVariant,
} from '../ui';

/*
 * UI kit gallery (dev only): every component, variant and state. Forced states use the is-hover,
 * is-active and is-focus classes. URL params: ?reduced=1, ?rage=0..5, ?ground=night.
 */

const STATES = [
  { label: 'rest', cls: undefined },
  { label: 'hover', cls: 'is-hover' },
  { label: 'pressed', cls: 'is-active' },
  { label: 'focus', cls: 'is-focus' },
] as const;

const W = 'min(100%, 360px)';

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="font-sans" style={{ margin: '0 0 16px', maxWidth: '64ch', fontSize: 15, lineHeight: 1.5, color: 'var(--color-walnut)' }}>
      {children}
    </p>
  );
}

function Stack({ children, gap = 14, align = 'flex-start' }: { children: ReactNode; gap?: number; align?: string }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap, alignItems: align }}>{children}</div>;
}

function Line({ children, gap = 16 }: { children: ReactNode; gap?: number }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center' }}>{children}</div>;
}

/* ------------------------------------------------------------------ Tickets */

function Tickets() {
  const [proof, setProof] = useState(true);
  const variants: TicketVariant[] = ['red', 'gold', 'forest', 'burgundy'];
  return (
    <Section title="Tickets">
      <Note>
        Two masked layers (cocoa shadow, coloured plate), no filters. Hover lifts 1 px, pressing sinks 2 px. Disabled prints Sold Out on
        the stub. Overlays and proof corrections sit outside the mask and overhang freely.
      </Note>
      <Row>
        <Specimen label="Red: rest, hover, pressed, focus" width={W}>
          <Stack>
            {STATES.map((s) => (
              <Ticket key={s.label} className={s.cls}>
                Unwrap your surprise
              </Ticket>
            ))}
          </Stack>
        </Specimen>
        <Specimen label="Variants and disabled" width={W}>
          <Stack>
            {variants.map((v) => (
              <Ticket key={v} variant={v}>
                {v === 'gold' ? 'Claim your blessing' : v === 'forest' ? 'Back to the stage' : v === 'burgundy' ? 'Burgundy flinch' : 'Ring it up'}
              </Ticket>
            ))}
            <Ticket disabled>Ring it up</Ticket>
            <Ticket variant="gold" aria-disabled="true">
              Claim your blessing
            </Ticket>
          </Stack>
        </Specimen>
        <Specimen label="Sizes: md, lg, full; anchor; no stub" width={W}>
          <Stack>
            <Ticket size="md">Medium</Ticket>
            <Ticket size="lg">Large ticket</Ticket>
            <div style={{ width: '100%' }}>
              <Ticket size="full">Unwrap your surprise</Ticket>
            </div>
            <Ticket href="#forms" variant="forest">
              An anchor ticket
            </Ticket>
            <Ticket stub={null} variant="gold">
              No stub
            </Ticket>
          </Stack>
        </Specimen>
      </Row>
      <div style={{ height: 24 }} />
      <Row>
        <Specimen label="On the night stage, proof-corrected (labelOverlay)" ground="night" width={W} minHeight={200}>
          <Stack align="center" gap={22}>
            <div style={{ marginTop: 30 }}>
              <Ticket
                size="lg"
                aria-label="Unwrap your Christmas surprise"
                labelOverlay={<ProofCorrection from="Unwrap your surprise" to="CLICK ME" show={proof} tone="dark" size={20} />}
              >
                Unwrap your surprise
              </Ticket>
            </div>
            <KeyCap tone="ivory" onClick={() => setProof((p) => !p)}>
              {proof ? 'Rub it out' : 'Proofread it'}
            </KeyCap>
          </Stack>
        </Specimen>
        <Specimen label="overlay slot: overhangs the notches" width={W} minHeight={200}>
          <div style={{ marginTop: 18 }}>
            <Ticket
              variant="red"
              overlay={
                <span
                  className="font-wood"
                  style={{
                    position: 'absolute',
                    right: -14,
                    top: -16,
                    padding: '3px 7px 1px',
                    background: 'var(--color-snow)',
                    border: '2px solid var(--color-cocoa)',
                    color: 'var(--color-cocoa)',
                    fontSize: 14,
                    rotate: '8deg',
                  }}
                >
                  HA
                </span>
              }
            >
              Send to Santa
            </Ticket>
          </div>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Stamps */

function Stamps() {
  const tones: StampTone[] = ['red', 'forest', 'cocoa'];
  return (
    <Section title="Stamp buttons">
      <Note>Outline stamps print through an ink-starved mask; solid stamps are a full block. Hover squares them up. Click one to see the ghost impression.</Note>
      <Row>
        <Specimen label="Outline red: rest, hover, pressed, focus, disabled" width={W}>
          <Line>
            {STATES.map((s) => (
              <StampButton key={s.label} className={s.cls}>
                I object
              </StampButton>
            ))}
            <StampButton disabled>I object</StampButton>
          </Line>
        </Specimen>
        <Specimen label="Solid red: rest, hover, pressed, focus, disabled" width={W}>
          <Line>
            {STATES.map((s) => (
              <StampButton key={s.label} variant="solid" className={s.cls}>
                Fair enough
              </StampButton>
            ))}
            <StampButton variant="solid" disabled>
              Fair enough
            </StampButton>
          </Line>
        </Specimen>
        <Specimen label="Tones (click for the ghost)" width={W}>
          <Stack>
            {tones.map((t) => (
              <Line key={t}>
                <StampButton tone={t}>Also yes</StampButton>
                <StampButton tone={t} variant="solid">
                  Yes
                </StampButton>
              </Line>
            ))}
          </Stack>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Keys */

function Keys() {
  const tones: KeyCapTone[] = ['cocoa', 'forest', 'red', 'ivory'];
  return (
    <Section title="Typewriter keys">
      <Row>
        <Specimen label="sm (38 px key, 44 px hit): rest, pressed, focus, disabled" width={W}>
          <Line>
            <KeyCap>Esc</KeyCap>
            <KeyCap className="is-active">Esc</KeyCap>
            <KeyCap className="is-focus">Skip</KeyCap>
            <KeyCap disabled>Skip</KeyCap>
          </Line>
        </Specimen>
        <Specimen label="md tones" width={W}>
          <Line>
            {tones.map((t) => (
              <KeyCap key={t} size="md" tone={t}>
                {t === 'forest' ? 'Allow' : t === 'ivory' ? 'Block' : t === 'red' ? 'Cancel' : 'Close'}
              </KeyCap>
            ))}
          </Line>
        </Specimen>
        <Specimen label="On forest felt, with icon and latched" ground="forest" width={W}>
          <Line>
            <KeyCap aria-label="Close">x</KeyCap>
            <KeyCap icon={<Icon name="esc" size={16} />}>Esc</KeyCap>
            <KeyCap pressed tone="ivory">
              Held
            </KeyCap>
            <KeyCap size="md" className="is-focus" tone="ivory">
              Skip intermission
            </KeyCap>
          </Line>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Enamel */

function Enamel() {
  const colours: Array<[EnamelColour, string]> = [
    ['red', 'Do not press'],
    ['forest', 'Press this one'],
    ['snow', 'Maybe'],
    ['burgundy', 'Not that one'],
    ['ice', 'Frozen'],
  ];
  return (
    <Section title="Enamel push buttons">
      <Row>
        <Specimen label="Switchboard colours on the arcade wall" ground="velvet" width="min(100%, 640px)">
          <Line gap={10}>
            {colours.map(([c, l]) => (
              <EnamelButton key={c} colour={c}>
                {l}
              </EnamelButton>
            ))}
          </Line>
        </Specimen>
        <Specimen label="56, 64, 72 px; pressed; focus; disabled; icon" ground="umber" width="min(100%, 640px)">
          <Line gap={10}>
            <EnamelButton size={56}>Small</EnamelButton>
            <EnamelButton size={72} colour="forest" icon={<Icon name="play" size={28} />}>
              Insert one cookie
            </EnamelButton>
            <EnamelButton pressed colour="burgundy">
              Pressed
            </EnamelButton>
            <EnamelButton className="is-focus" colour="snow">
              Focus
            </EnamelButton>
            <EnamelButton disabled>Out of order</EnamelButton>
            <EnamelButton colour="ice" aria-label="Freeze" />
          </Line>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Plates, signs, tags, links */

function Hardware() {
  return (
    <Section title="Brass plates, wooden signs, kraft tags, text links">
      <Row>
        <Specimen label="Brass plates: rest, pressed, focus, disabled" width={W}>
          <Stack>
            <BrassPlate>Step away from the machine</BrassPlate>
            <BrassPlate className="is-active">Pressed plate</BrassPlate>
            <BrassPlate className="is-focus" icon={<Icon name="burn" size={18} />}>
              Burn the Records
            </BrassPlate>
            <BrassPlate disabled>Out of service</BrassPlate>
          </Stack>
        </Specimen>
        <Specimen label="Brass on umber" ground="umber" width={W}>
          <Stack>
            <BrassPlate>Step away from the machine</BrassPlate>
            <BrassPlate screws={false}>No screws</BrassPlate>
          </Stack>
        </Specimen>
        <Specimen label="Wooden signs: left, right, none; sm; sub; focus; disabled" width={W}>
          <Stack>
            <WoodSign arrow="left">Back</WoodSign>
            <WoodSign arrow="right">To the Arcade</WoodSign>
            <WoodSign sub="Tinsel and Sons · Est. 1725">Penny Arcade</WoodSign>
            <Line>
              <WoodSign arrow="left" size="sm" icon={<Manicule direction="left" size={22} />}>
                Back
              </WoodSign>
              <WoodSign arrow="right" size="sm">
                Next
              </WoodSign>
            </Line>
            <WoodSign arrow="right" className="is-focus">
              Focus
            </WoodSign>
            <WoodSign arrow="left" disabled>
              Closed
            </WoodSign>
          </Stack>
        </Specimen>
        <Specimen label="Signs on the night stage" ground="night" width={W}>
          <Stack>
            <WoodSign arrow="right" href="#forms">
              Letters Office
            </WoodSign>
            <WoodSign arrow="left" className="is-focus">
              Back to the stage
            </WoodSign>
          </Stack>
        </Specimen>
        <Specimen label="Kraft tags: rest, hover (looping), pressed, focus, disabled" width={W}>
          <Stack gap={12}>
            <KraftTag>Pull the rope</KraftTag>
            <KraftTag rotation={2} className="is-hover">
              Tiptoe past
            </KraftTag>
            <KraftTag rotation={-1} className="is-active">
              Lift the blind
            </KraftTag>
            <KraftTag rotation={1.5} className="is-focus">
              Flip the postcard
            </KraftTag>
            <KraftTag disabled>Keep exploring</KraftTag>
          </Stack>
        </Specimen>
        <Specimen label="Text links" width={W}>
          <Stack>
            <p className="font-sans" style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>
              Read <TextLink href="#paper">a note on storage</TextLink> or the <TextLink href="#paper" className="is-hover">Rules of the Workshop</TextLink>{' '}
              before you click anything else, which you will.
            </p>
            <TextLink standalone onClick={() => undefined}>
              undo the elf
            </TextLink>
            <TextLink standalone href="#forms" className="is-focus">
              Stop the press
            </TextLink>
          </Stack>
        </Specimen>
        <Specimen label="Snow links on dark" ground="pine" width={W}>
          <p className="font-sans" style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--color-snow)' }}>
            The <TextLink tone="snow" href="#forms">Control Cabinet</TextLink> is always open. <TextLink tone="snow" href="#forms" className="is-hover">Hovered link</TextLink>.
          </p>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Manicules */

function Manicules() {
  return (
    <Section title="Manicules">
      <Row>
        <Specimen label="30 px (nav), every direction" width={W}>
          <Line gap={22}>
            <Manicule direction="right" />
            <Manicule direction="left" />
            <Manicule direction="down" />
            <Manicule direction="up" />
          </Line>
        </Specimen>
        <Specimen label="Large, to check the drawing" width={W}>
          <Line gap={22}>
            <Manicule size={120} />
            <Manicule size={72} direction="down" />
          </Line>
        </Specimen>
        <Specimen label="On a dark ground" ground="pine" width={W}>
          <Line gap={22}>
            <Manicule size={48} />
            <Manicule size={48} direction="left" />
          </Line>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Proof corrections */

const LADDER = ['NOT ME', 'ARE YOU BLIND?', 'WRONG ONE.', 'TRY AGAIN.', 'YOU’RE GETTING CLOSER.', 'FINE. CLICK ME.'];

function Proofs() {
  const [on, setOn] = useState(true);
  const [step, setStep] = useState(0);
  const [printed, setPrinted] = useState('UNWRAP YOUR SURPRISE');
  const [ladderShow, setLadderShow] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const advance = () => {
    const next = LADDER[step % LADDER.length];
    setLadderShow(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setPrinted(next);
      setLadderShow(false);
    }, 1300);
    setStep((s) => s + 1);
  };
  const to = LADDER[(step - 1 + LADDER.length) % LADDER.length];
  return (
    <Section title="Proof corrections">
      <Note>
        Strike at -4deg, caret, new words in red pencil above, then a rub-out. Decorative only: accessible names never change. Reduced motion
        makes it instant.
      </Note>
      <Row>
        <Specimen label="Running-head label, light" width={W} minHeight={130}>
          <Stack align="center" gap={18}>
            <span className="font-fell-sc" style={{ fontSize: 18, marginTop: 24, letterSpacing: '.04em' }}>
              <span style={{ color: 'var(--color-red)', marginRight: 8 }} className="font-fell">
                III
              </span>
              <span className="np-labelbox">
                Games
                <ProofCorrection from="Games" to="Gnome" show={on} />
              </span>
            </span>
            <KeyCap onClick={() => setOn((v) => !v)}>{on ? 'Erase' : 'Correct'}</KeyCap>
          </Stack>
        </Specimen>
        <Specimen label="On walnut, dark tone" ground="walnut" width={W} minHeight={130}>
          <span className="font-fell-sc" style={{ fontSize: 18, color: 'var(--color-snow)', marginTop: 24, letterSpacing: '.04em' }}>
            <span className="np-labelbox">
              Leaderboard
              <ProofCorrection from="Leaderboard" to="Loserboard" show={on} tone="dark" />
            </span>
          </span>
        </Specimen>
        <Specimen label="Inline, standalone (score commentary)" width={W} minHeight={130}>
          <span className="font-sans tabular" style={{ fontSize: 22, fontWeight: 700, marginTop: 24 }}>
            <ProofCorrection inline from="+10" to="+10 (barely)" show={on} />
          </span>
        </Specimen>
        <Specimen label="The hero ladder (click the ticket)" width={W} minHeight={160}>
          <div style={{ marginTop: 34 }}>
            <Ticket
              onClick={advance}
              aria-label="Unwrap your Christmas surprise"
              labelOverlay={<ProofCorrection from={printed} to={to} show={ladderShow} size={18} />}
            >
              {printed}
            </Ticket>
          </div>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Paper */

function PaperSection() {
  const sheets: Array<{ stock: PaperStock; edge: PaperEdge; label: string; rotate?: number; shadow?: 'paper' | 'lift' | 'none' }> = [
    { stock: 'ivory', edge: 'straight', label: 'ivory, straight, paper shadow' },
    { stock: 'snow', edge: 'torn-top', label: 'snow, torn top (memo), lift', rotate: -1.6, shadow: 'lift' },
    { stock: 'aged', edge: 'deckle', label: 'aged, deckle', rotate: 1 },
    { stock: 'buff', edge: 'straight', label: 'buff (telegram), lift', shadow: 'lift' },
    { stock: 'blush', edge: 'deckle', label: 'blush, deckle (love letter)', rotate: -1 },
    { stock: 'kraft', edge: 'torn-bottom', label: 'kraft, torn bottom' },
    { stock: 'snow', edge: 'straight', label: 'snow, no shadow', shadow: 'none' },
  ];
  return (
    <Section title="Paper">
      <div id="paper" />
      <Note>
        The element is the content box; stock and hard shadow are clipped layers behind it, so torn and deckled sheets keep their shadow
        and anything (the red-bead pin here) may overhang.
      </Note>
      <Row gap={28}>
        {sheets.map((s) => (
          <Specimen key={s.label} label={s.label} width="min(100%, 250px)">
            <Paper stock={s.stock} edge={s.edge} rotate={s.rotate} shadow={s.shadow} seed={s.label} style={{ width: 200, padding: '22px 18px 18px' }}>
              <p className="font-fell" style={{ margin: 0, fontSize: 22, lineHeight: 1.1 }}>
                Printed with care.
              </p>
              <p className="font-sans" style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.45 }}>
                Proofread with none. {s.stock} stock.
              </p>
            </Paper>
          </Specimen>
        ))}
        <Specimen label="ruled, torn top, pinned (memo)" width="min(100%, 340px)">
          <Paper stock="ruled" edge="torn-top" shadow="lift" rotate={-1.6} seed="memo" style={{ width: 'min(300px, 100%)', padding: '32px 18px 16px 62px', marginTop: 12 }}>
            <svg width="40" height="56" viewBox="0 0 40 56" aria-hidden="true" style={{ position: 'absolute', left: '50%', top: -18, translate: '-50% 0', rotate: '8deg' }}>
              <line x1="20" y1="18" x2="20" y2="54" stroke="#7C5A24" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="20" cy="13" r="11" fill="#B23A30" stroke="#2B1B12" strokeWidth="2" />
              <path d="M13.5 9.5 A 7 7 0 0 1 19 6" fill="none" stroke="#FBF6EA" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
            </svg>
            <p className="font-fell-sc" style={{ margin: 0, fontSize: 14, lineHeight: '32px', color: 'var(--color-walnut)' }}>
              From the desk of Tinsel, Q.A.
            </p>
            <p className="hand" style={{ margin: 0, fontSize: 24, lineHeight: '32px', fontWeight: 700 }}>
              Psst. Hey. You.
            </p>
            <p className="font-sans" style={{ margin: 0, fontSize: 16, lineHeight: '32px' }}>
              Santa wants to know why you are clicking so much.
            </p>
          </Paper>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Close X */

function CloseXs() {
  const items: Array<{ v: CloseXVariant; ground?: 'night' | 'pine' | 'walnut' | 'velvet' | 'umber' | 'forest' | 'ivory' | 'snow'; label: string; tone?: 'ink' | 'snow' }> = [
    { v: 'pencil-circle', label: 'pencil-circle (memo)' },
    { v: 'bevel', label: 'bevel (CHRISTMAS.EXE)' },
    { v: 'perforated-tab', label: 'perforated-tab (tape)' },
    { v: 'tassel', label: 'tassel (intermission)', ground: 'night' },
    { v: 'drawn', label: 'drawn (scribble)' },
    { v: 'key', label: 'key (medal)', ground: 'forest' },
    { v: 'typed-withdraw', label: 'typed-withdraw (form)', ground: 'snow' },
    { v: 'printed-tiny', label: 'printed-tiny (broadside)' },
    { v: 'brass', label: 'brass (cabinet, tin)', ground: 'walnut' },
    { v: 'scissors', label: 'scissors (tag)' },
    { v: 'standard', label: 'standard' },
    { v: 'drawn', label: 'drawn, snow tone', ground: 'night', tone: 'snow' },
  ];
  return (
    <Section title="Close X objects">
      <Note>Every popup kind carries its own X. The box is the hit area (32 px, 44 px on touch); the tape tab and the tassel are 44 px.</Note>
      <Row gap={16}>
        {items.map((it) => (
          <Specimen key={it.label} label={it.label} ground={it.ground} width={150} minHeight={70}>
            {it.v === 'bevel' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-forest)', padding: '3px 3px 3px 8px', width: 120 }}>
                <span className="font-typed" style={{ color: 'var(--color-snow)', fontSize: 13, flex: 1 }}>
                  XMAS.EXE
                </span>
                <CloseX variant="bevel" />
              </div>
            ) : it.v === 'perforated-tab' ? (
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--color-buff) var(--grain)', paddingLeft: 8 }}>
                <span className="font-typed" style={{ fontSize: 13 }}>
                  STOP
                </span>
                <CloseX variant="perforated-tab" />
              </div>
            ) : (
              <CloseX variant={it.v} tone={it.tone} />
            )}
          </Specimen>
        ))}
        <Specimen label="focus, pressed" width={150} minHeight={70}>
          <Line gap={8}>
            <CloseX variant="pencil-circle" className="is-focus" />
            <CloseX variant="brass" className="is-active" />
          </Line>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Sheets */

function Sheets() {
  const [side, setSide] = useState<'right' | 'bottom' | 'full' | null>(null);
  const [level, setLevel] = useState('medium');
  const close = () => setSide(null);
  const chapters = [
    ['I', 'Home', '1'],
    ['II', 'Christmas Wishes', '9'],
    ['III', 'Games', '21'],
    ['IV', 'Gift Shop', '33'],
    ['V', 'Santa’s Office', '45'],
    ['VI', 'Advent Calendar', '57'],
    ['VII', 'Leaderboard', '69'],
    ['§', 'About', '81'],
    ['Epilogue', 'Finale', '93'],
  ];
  return (
    <Section title="Sheets">
      <Note>
        Portal to body, z 80, flat scrim, focus trapped (Tab cycles inside), Escape closes, focus returns to the opener, page scroll locked
        without a shift. The sheet draws no material: the child is the object.
      </Note>
      <Line>
        <KeyCap id="open-right" size="md" onClick={() => setSide('right')}>
          Open right sheet
        </KeyCap>
        <KeyCap id="open-bottom" size="md" tone="forest" onClick={() => setSide('bottom')}>
          Open bottom sheet
        </KeyCap>
        <KeyCap id="open-full" size="md" tone="red" onClick={() => setSide('full')}>
          Open Contents page
        </KeyCap>
      </Line>

      <Sheet open={side === 'right'} onClose={close} side="right" labelledBy="sheet-right-title">
        <Paper stock="aged" shadow="none" style={{ minHeight: '100%', padding: '24px 24px 32px', borderLeft: '2px solid var(--color-cocoa)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <h2 id="sheet-right-title" className="font-fell" style={{ margin: 0, fontSize: 30, fontStyle: 'italic' }}>
              The Control Cabinet
            </h2>
            <CloseX variant="brass" onClick={close} data-testid="sheet-close" />
          </div>
          <p className="font-sans" style={{ fontSize: 15, lineHeight: 1.5 }}>
            A stand-in for the walnut cabinet door. Tab cycles inside; Escape closes.
          </p>
          <fieldset style={{ border: 0, margin: '8px 0 12px', padding: 0 }}>
            <legend className="font-fell-sc" style={{ fontSize: 15, marginBottom: 4 }}>
              Chaos level
            </legend>
            {['mild', 'medium', 'maximum'].map((l) => (
              <div key={l}>
                <InkRadio name="sheet-level" value={l} checked={level === l} onChange={() => setLevel(l)} label={l[0].toUpperCase() + l.slice(1)} />
              </div>
            ))}
          </fieldset>
          <InkCheckbox label="Sound effects" defaultChecked />
          <div style={{ marginTop: 18 }}>
            <BrassPlate onClick={close}>Close the cabinet</BrassPlate>
          </div>
        </Paper>
      </Sheet>

      <Sheet open={side === 'bottom'} onClose={close} side="bottom" labelledBy="sheet-bottom-title" bottomOffset="calc(80px + env(safe-area-inset-bottom))">
        <Paper stock="snow" edge="torn-top" shadow="none" style={{ padding: '26px 20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, maxWidth: 720, margin: '0 auto' }}>
            <h2 id="sheet-bottom-title" className="font-fell" style={{ margin: 0, fontSize: 26 }}>
              A bottom sheet above the dock
            </h2>
            <CloseX variant="standard" onClick={close} />
          </div>
          <div style={{ maxWidth: 720, margin: '12px auto 0' }}>
            <Line>
              <StampButton variant="solid" onClick={close}>
                Fair enough
              </StampButton>
              <StampButton onClick={close}>I object</StampButton>
              <KeyCap onClick={close}>Cancel</KeyCap>
            </Line>
          </div>
        </Paper>
      </Sheet>

      <Sheet open={side === 'full'} onClose={close} side="full" labelledBy="sheet-full-title">
        <Paper stock="ivory" edge="torn-bottom" shadow="lift" style={{ minHeight: '100%', padding: '24px 20px 110px' }}>
          <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 id="sheet-full-title" className="font-fell-sc" style={{ margin: 0, fontSize: 20, letterSpacing: '.04em' }}>
                Contents
              </h2>
              <CloseX variant="standard" onClick={close} />
            </div>
            <ol style={{ listStyle: 'none', margin: '16px 0 0', padding: 0 }}>
              {chapters.map(([n, label, p]) => (
                <li key={label} style={{ display: 'flex', alignItems: 'baseline', gap: 10, padding: '6px 0' }}>
                  <span className="font-fell" style={{ color: 'var(--color-red)', fontSize: 22, minWidth: 44 }}>
                    {n}
                  </span>
                  <TextLink href="#forms" onClick={close} className="font-fell" style={{ fontFamily: 'var(--font-fell)', fontSize: 24 }}>
                    {label}
                  </TextLink>
                  <span aria-hidden="true" style={{ flex: 1, borderBottom: '2px dotted var(--color-cocoa)', translate: '0 -6px' }} />
                  <span className="font-fell" style={{ fontStyle: 'italic', fontSize: 18 }}>
                    p. {p}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Paper>
      </Sheet>
    </Section>
  );
}

/* ------------------------------------------------------------------ Forms */

function Forms() {
  const [name, setName] = useState('The Last Clicker');
  const [cookies, setCookies] = useState('41');
  const [nice, setNice] = useState('define');
  const [yes, setYes] = useState(true);
  const [also, setAlso] = useState(false);
  const [letter, setLetter] = useState('Dear Santa, I would like one quiet evening and a sock that matches the other sock.');
  const [from, setFrom] = useState('');
  const [chimney, setChimney] = useState('brick');
  return (
    <Section title="Forms">
      <div id="forms" />
      <Row gap={32}>
        <Specimen label="Form NC-1: official labels, typed values, filled, errors" width="min(100%, 480px)">
          <Paper as="form" stock="snow" rotate={-1} shadow="lift" style={{ width: 'min(420px, 100%)', padding: '22px 24px 26px', border: '1.5px solid var(--color-cocoa)' }} onSubmit={(e) => e.preventDefault()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, borderBottom: '3px double var(--color-cocoa)', paddingBottom: 8, marginBottom: 14 }}>
              <span className="font-wood" style={{ fontSize: 21, textTransform: 'uppercase', lineHeight: 1.05 }}>
                Form NC-1
              </span>
              <span className="font-fell-sc" style={{ fontSize: 14, textAlign: 'right', color: 'var(--color-walnut)', lineHeight: 1.2 }}>
                Naughty or Nice Determination
              </span>
            </div>
            <Stack gap={10}>
              <div style={{ width: '100%' }}>
                <UnderlineField labelStyle="official" number={1} label="Full name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. The Last Clicker" ok={name.trim().length > 2} autoComplete="off" />
              </div>
              <div style={{ width: '100%' }}>
                <UnderlineField
                  labelStyle="official"
                  number={2}
                  label="Christmas cookies eaten"
                  type="number"
                  inputMode="numeric"
                  value={cookies}
                  onChange={(e) => setCookies(e.target.value)}
                  error="Santa doesn’t believe you. Enter it again, slower."
                />
              </div>
              <div style={{ width: '100%' }}>
                <UnderlineField labelStyle="official" number={3} label="Times you procrastinated" placeholder="Later." disabled hint="Fill this in later." />
              </div>
              <div style={{ width: '100%' }}>
                <UnderlineField labelStyle="official" number={5} label="Forced focus look" placeholder="Santa already knows" className="is-focus" />
              </div>
              <fieldset style={{ border: 0, margin: 0, padding: 0, width: '100%' }}>
                <legend className="np-field__label" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 12, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--color-walnut)' }}>
                  <span className="np-field__num">(4)</span> Have you been nice?
                </legend>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', columnGap: 12 }}>
                  {[
                    ['yes', 'Yes, obviously'],
                    ['mostly', 'Mostly'],
                    ['define', 'Define nice'],
                    ['none', 'No comment'],
                  ].map(([v, l]) => (
                    <InkRadio key={v} name="nice" value={v} checked={nice === v} onChange={() => setNice(v)} label={l} />
                  ))}
                </div>
              </fieldset>
              <Line gap={20}>
                <InkCheckbox label="Yes" checked={yes} onChange={(e) => setYes(e.target.checked)} />
                <InkCheckbox label="Also yes" checked={also} onChange={(e) => setAlso(e.target.checked)} />
                <InkCheckbox label="Focus" className="is-focus" />
                <InkCheckbox label="Void" disabled />
              </Line>
              <div style={{ width: '100%' }}>
                <ManiculeSelect labelStyle="official" number={6} label="Chimney type" value={chimney} onChange={(e) => setChimney(e.target.value)}>
                  <option value="brick">Brick, sooty</option>
                  <option value="stone">Stone, draughty</option>
                  <option value="none">None (flat)</option>
                </ManiculeSelect>
              </div>
              <div style={{ marginTop: 8 }}>
                <Ticket type="submit">Submit to Santa</Ticket>
              </div>
            </Stack>
          </Paper>
        </Specimen>

        <Specimen label="Letter: storybook labels, ruled textarea, ink bottle" width="min(100%, 520px)">
          <Paper stock="snow" edge="deckle" seed="letter" shadow="paper" style={{ width: 'min(460px, 100%)', padding: '24px 22px 22px' }}>
            <p className="font-script" style={{ margin: '0 0 6px', fontSize: 40, lineHeight: 1 }}>
              Dear Santa,
            </p>
            <UnderlineField
              multiline
              rows={5}
              valueFont="hand"
              label="Your wish"
              maxLength={220}
              value={letter}
              onChange={(e) => setLetter(e.target.value)}
              aria-describedby="ink-count"
              hint="Write your wish. Keep it short. He reads 8 billion of these."
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <InkCounter id="ink-count" value={letter.length} max={220} />
            </div>
            <div style={{ marginTop: 14 }}>
              <UnderlineField label="From" valueFont="hand" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your name, or a pseudonym" error={from.trim() ? undefined : 'Santa needs this.'} />
            </div>
            <div style={{ marginTop: 14 }}>
              <UnderlineField labelStyle="plain" label="Plain Franklin field" placeholder="Franklin 17 px elsewhere" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18, flexWrap: 'wrap' }}>
              <InkCounter value={142} max={220} />
              <InkCounter value={219} max={220} />
              <InkCounter value={240} max={220} />
              <InkCounter value={3} max={220} text="2,200 of 220" />
              <OkStamp />
            </div>
          </Paper>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Text effects */

const LEVELS = ['Mildly Festive', 'Santa’s Patience Is Running Out', 'The Elves Are Concerned', 'Full Krampus'];

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function Effects() {
  const [run, setRun] = useState(0);
  const [secs, setSecs] = useState(1 * 86400 + 7 * 3600 + 19 * 60 + 29);
  const [lvl, setLvl] = useState(0);
  const [rage, setRage] = useState(47);
  const [score, setScore] = useState(120);
  useEffect(() => {
    const a = window.setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    const b = window.setInterval(() => setLvl((l) => (l + 1) % LEVELS.length), 2600);
    const c = window.setInterval(() => setScore((s) => (s + 10) % 10000), 1700);
    return () => {
      window.clearInterval(a);
      window.clearInterval(b);
      window.clearInterval(c);
    };
  }, []);
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const unit = (txt: string) => (
    <span className="font-sans" style={{ fontWeight: 800, fontSize: 13, letterSpacing: '.1em', margin: '0 10px 0 6px' }}>
      {txt}
    </span>
  );
  return (
    <Section title="Text effects">
      <Line>
        <KeyCap onClick={() => setRun((r) => r + 1)}>Replay</KeyCap>
      </Line>
      <div style={{ height: 16 }} />
      <Row>
        <Specimen label="Typewriter, 28 ms per character" width="min(100%, 420px)" minHeight={110}>
          <Paper stock="buff" style={{ padding: '10px 14px', width: '100%' }}>
            <Typewriter key={run} className="font-typed" text="SANTA IS TYPING STOP STILL TYPING STOP" caret as="p" style={{ margin: 0, fontSize: 15, letterSpacing: '.04em' }} />
          </Paper>
        </Specimen>
        <Specimen label="HandReveal, steps(8), 500 ms" width="min(100%, 420px)" minHeight={110}>
          <HandReveal key={run} className="hand" style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-red)', rotate: '-3deg' }}>
            You’re still clicking? Interesting.
          </HandReveal>
        </Specimen>
        <Specimen label="Split-flap countdown (per character)" width="min(100%, 560px)" minHeight={110}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', rowGap: 8 }}>
            <SplitFlap value={pad(d)} size={40} />
            {unit('DAYS')}
            <SplitFlap value={pad(h)} size={40} />
            {unit('HOURS')}
            <SplitFlap value={pad(m)} size={40} />
            {unit('MINS')}
            <SplitFlap value={pad(s)} size={40} />
            {unit('SECS')}
          </div>
        </Specimen>
        <Specimen label="Split-flap line (dock level name)" ground="walnut" width="min(100%, 360px)" minHeight={110}>
          <span className="font-fell" style={{ fontStyle: 'italic', fontSize: 20, color: 'var(--color-snow)' }}>
            <SplitFlap per="line" value={LEVELS[lvl]} />
          </span>
        </Specimen>
        <Specimen label="Odometer, dock size, with % (click to change)" ground="walnut" width="min(100%, 360px)" minHeight={110}>
          <Line gap={10}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Odometer value={rage} digits={3} />
              <span className="font-sans" style={{ color: 'var(--color-gold-hi)', fontWeight: 700, fontSize: 16 }}>
                %
              </span>
            </span>
            <KeyCap tone="ivory" onClick={() => setRage((r) => Math.min(100, r + 7))}>
              +7
            </KeyCap>
            <KeyCap tone="ivory" onClick={() => setRage(0)}>
              Reset
            </KeyCap>
          </Line>
        </Specimen>
        <Specimen label="Score odometer (4 wheels) and brass frame" width="min(100%, 360px)" minHeight={110}>
          <Stack align="center">
            <Odometer value={score} digits={4} size={34} />
            <Odometer value={score * 37 + 1} digits={6} size={28} frame="brass" />
          </Stack>
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ Museum labels */

function HoverAnchor({ label, children }: { label: string; children: (p: ReturnType<typeof useMuseumLabel<HTMLButtonElement>>) => ReactNode }) {
  const m = useMuseumLabel<HTMLButtonElement>();
  return (
    <>
      {children(m)}
      <MuseumLabel {...m.labelProps}>{label}</MuseumLabel>
    </>
  );
}

function Museum() {
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <Section title="Museum labels">
      <Note>Hover with a mouse or focus with the keyboard for 500 ms. The engine decides how often through shouldShow.</Note>
      <Row>
        <Specimen label="Hover or focus (always shows here)" width={W} minHeight={150}>
          <Line>
            <HoverAnchor label="This button was last clicked 0.4 seconds ago. By you.">
              {(m) => (
                <StampButton ref={m.anchorRef} {...m.anchorProps}>
                  Hover me
                </StampButton>
              )}
            </HoverAnchor>
            <HoverAnchor label="This is a button. Probably.">
              {(m) => (
                <KeyCap ref={m.anchorRef} {...m.anchorProps}>
                  Or me
                </KeyCap>
              )}
            </HoverAnchor>
          </Line>
        </Specimen>
        <Specimen label="Forced open, top and bottom" width={W} minHeight={260}>
          <span ref={a} className="font-fell-sc" style={{ fontSize: 16, padding: 6, border: '1.5px dashed var(--color-walnut)' }}>
            The anchor
          </span>
          {ready ? (
            <>
              <MuseumLabel open anchor={a} placement="top">
                Certified festive by the North Pole Bureau of Standards.
              </MuseumLabel>
              <MuseumLabel open anchor={a} placement="bottom">
                Warning: may contain tinsel.
              </MuseumLabel>
            </>
          ) : null}
        </Specimen>
        <Specimen label="Forced open, right (flips when there is no room)" width={W} minHeight={180}>
          <span ref={b} className="font-fell-sc" style={{ fontSize: 16, padding: 6, border: '1.5px dashed var(--color-walnut)' }}>
            Anchor two
          </span>
          {ready ? (
            <MuseumLabel open anchor={b} placement="right">
              Fun fact: this link is 87 pixels wide.
            </MuseumLabel>
          ) : null}
        </Specimen>
      </Row>
    </Section>
  );
}

/* ------------------------------------------------------------------ page */

function Toolbar() {
  const reduced = new URLSearchParams(location.search).get('reduced') === '1';
  return (
    <p className="font-sans" style={{ margin: '0 0 28px', fontSize: 15 }}>
      <TextLink href={reduced ? '?' : '?reduced=1'}>{reduced ? 'Full motion' : 'Reduced motion'}</TextLink>
      {'  ·  '}
      <TextLink href="?rage=4">Rage level IV handwriting</TextLink>
    </p>
  );
}

mountGallery(
  'The UI kit',
  <>
    <Toolbar />
    <Tickets />
    <Stamps />
    <Keys />
    <Enamel />
    <Hardware />
    <Manicules />
    <Proofs />
    <PaperSection />
    <CloseXs />
    <Sheets />
    <Forms />
    <Effects />
    <Museum />
  </>,
);
