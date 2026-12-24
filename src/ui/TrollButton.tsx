import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { Icon } from '../art/Icon';
import type { IconId } from '../art/icons/ids';
import { Tinsel } from '../art/characters';
import { useReducedMotionPref } from '../core/motion';
import type { ButtonView, Modality } from '../core/engine/types';
import { burst } from '../effects/bus';
import { PressStrip } from '../loaders/PressStrip';
import type { ControlSpec } from '../rooms/kit';
import { BrassPlate } from './BrassPlate';
import { EnamelButton, type EnamelColour } from './EnamelButton';
import { KeyCap } from './KeyCap';
import { KraftTag } from './KraftTag';
import { MuseumLabel } from './MuseumLabel';
import { ProofCorrection } from './ProofCorrection';
import { StampButton } from './StampButton';
import { TextLink } from './TextLink';
import { Ticket, type TicketVariant } from './Ticket';
import { WoodSign } from './WoodSign';
import { chaos, useChaosSelector } from './chaosLink';
import { cx } from './cx';
import { AnchoredFx, useHold, type RectLike } from './trollFx';

/*
 * TrollButton (spec 7.5, 10.9; CRITIC 11, 30, 38, 42): draws a ControlSpec with the ui-kit object for its
 * variant and every B01 to B12 visual from the engine's ButtonView. The engine decides; this only draws.
 * The accessible name always contains the truthful label, DOM order and focus never move (swap and dodge
 * are transforms), and keyboard activation goes through the same interact() call as a click.
 */

type Look = Record<string, unknown>;

const FLINCH_STEPS = ['red', 'burgundy', 'red', 'forest'] as const;
type FlinchColour = (typeof FLINCH_STEPS)[number];

function asIcon(v: unknown, size: number): ReactNode {
  if (typeof v === 'string') return <Icon name={v as IconId} size={size} />;
  return (v as ReactNode) ?? undefined;
}

/** 300 ms per colour, red then burgundy then red then forest. Never gold between the dark steps (CRITIC 11). */
function useFlinchColour(flinch: ButtonView['flinch']): FlinchColour | null {
  const [step, setStep] = useState(-1);
  const n = flinch?.n ?? 0;
  useEffect(() => {
    if (!flinch) {
      setStep(-1);
      return;
    }
    setStep(0);
    const ids = [1, 2, 3].map((i) => window.setTimeout(() => setStep(i), i * 300));
    const end = window.setTimeout(() => setStep(-1), 1200);
    return () => {
      ids.forEach(window.clearTimeout);
      window.clearTimeout(end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  return step < 0 ? null : FLINCH_STEPS[step];
}

interface FaceExtras {
  onClick: (e: MouseEvent<HTMLElement>) => void;
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
  ref: (el: HTMLElement | null) => void;
}

interface FaceProps {
  spec: ControlSpec;
  extras: Partial<FaceExtras>;
  ariaLabel: string;
  visible: ReactNode;
  overlay?: ReactNode;
  labelOverlay?: ReactNode;
  style?: CSSProperties;
  className?: string;
  flinch: FlinchColour | null;
  busy?: boolean;
  safe?: boolean;
  data?: Record<string, string | number | boolean | undefined>;
}

/** The ui-kit object for the spec's variant. */
function Face({ spec, extras, ariaLabel, visible, overlay, labelOverlay, style, className, flinch, busy, safe, data }: FaceProps) {
  const look = (spec.look ?? {}) as Look;
  const own = look.labelOverlay as ReactNode | undefined;
  const lo = own ? (
    <>
      {own}
      {labelOverlay}
    </>
  ) : (
    labelOverlay
  );
  const common = {
    ...(spec.attrs ?? {}),
    ...extras,
    ...data,
    'aria-label': ariaLabel,
    'aria-busy': busy ? true : undefined,
    'data-troll-key': spec.trollKey,
    'data-variant': spec.variant,
    ...(safe ? { 'data-chaos-safe': '' } : null),
    disabled: spec.disabled,
    style: { ...spec.style, ...style },
    className: cx(spec.className, className),
  } as Record<string, unknown>;
  const lookSize = look.size;

  switch (spec.variant) {
    case 'ticket': {
      let variant = (look.variant as TicketVariant | undefined) ?? 'red';
      if (flinch) variant = flinch;
      return (
        <Ticket
          {...(common as object)}
          variant={variant}
          size={(lookSize as 'md' | 'lg' | 'full' | undefined) ?? 'md'}
          stub={look.stub as ReactNode}
          overlay={overlay}
          labelOverlay={lo}
        >
          {visible}
        </Ticket>
      );
    }
    case 'stamp': {
      const tone = flinch ? (flinch === 'burgundy' ? 'cocoa' : flinch) : (look.tone as 'red' | 'forest' | 'cocoa' | undefined);
      return (
        <StampButton {...(common as object)} variant={look.variant as 'outline' | 'solid' | undefined} tone={tone} overlay={overlay} labelOverlay={lo}>
          {visible}
        </StampButton>
      );
    }
    case 'key': {
      const tone = flinch ? (flinch === 'burgundy' ? 'cocoa' : flinch) : (look.tone as 'cocoa' | 'forest' | 'red' | 'ivory' | undefined);
      return (
        <KeyCap
          {...(common as object)}
          size={lookSize as 'sm' | 'md' | undefined}
          tone={tone}
          icon={asIcon(look.icon, 18)}
          overlay={overlay}
          labelOverlay={lo}
        >
          {visible}
        </KeyCap>
      );
    }
    case 'enamel': {
      const colour = (flinch ?? (look.colour as EnamelColour | undefined)) as EnamelColour | undefined;
      const slip = look.slip as ReactNode | undefined;
      const hasSlip = slip !== undefined || spec.children !== undefined;
      return (
        <EnamelButton
          {...(common as object)}
          colour={colour}
          size={typeof lookSize === 'number' ? lookSize : undefined}
          icon={asIcon(look.icon, 24)}
          overlay={overlay}
          labelOverlay={lo}
        >
          {hasSlip ? visible : undefined}
        </EnamelButton>
      );
    }
    case 'plate':
      return (
        <BrassPlate {...(common as object)} icon={asIcon(look.icon, 18)} screws={look.screws as boolean | undefined} seed={look.seed as string | number | undefined} overlay={overlay} labelOverlay={lo}>
          {visible}
        </BrassPlate>
      );
    case 'sign':
      return (
        <WoodSign
          {...(common as object)}
          arrow={look.arrow as 'left' | 'right' | 'none' | undefined}
          size={lookSize as 'sm' | 'md' | undefined}
          sub={look.sub as ReactNode}
          icon={asIcon(look.icon, 18)}
          overlay={overlay}
          labelOverlay={lo}
        >
          {visible}
        </WoodSign>
      );
    case 'tag':
      return (
        <KraftTag {...(common as object)} rotation={look.rotation as number | undefined} overlay={overlay} labelOverlay={lo}>
          {visible}
        </KraftTag>
      );
    case 'link':
      return (
        <TextLink {...(common as object)} tone={look.tone as 'ink' | 'snow' | undefined} standalone={look.standalone as boolean | undefined} labelOverlay={lo}>
          {visible}
        </TextLink>
      );
    default:
      return null;
  }
}

/** Bare controls (chrome objects, scene props): a plain button that forwards className, style, children and attrs. */
function BareFace({ spec, extras, ariaLabel, visible, overlay, labelOverlay, style, className, busy, safe, data }: FaceProps) {
  const { ref, ...handlers } = extras;
  return (
    <button
      type="button"
      {...(spec.attrs as object)}
      {...handlers}
      {...data}
      ref={ref}
      aria-label={ariaLabel}
      aria-busy={busy ? true : undefined}
      data-troll-key={spec.trollKey}
      data-variant={spec.variant}
      {...(safe ? { 'data-chaos-safe': '' } : null)}
      disabled={spec.disabled}
      className={cx(spec.className, className)}
      style={{ position: 'relative', ...spec.style, ...style }}
    >
      {visible}
      {labelOverlay != null ? (
        <span className="np-troll-bare-proof" aria-hidden="true">
          {labelOverlay}
        </span>
      ) : null}
      {overlay}
    </button>
  );
}

function isBare(spec: ControlSpec): boolean {
  return Boolean((spec.look as Look | undefined)?.bare);
}

function printedText(spec: ControlSpec): string | null {
  const c = spec.children;
  if (c === undefined || c === null) return spec.label;
  if (typeof c === 'string') return c;
  return null;
}

/** Safe controls: the same objects, never trolled, never touching the engine. */
function SafeControl({ spec }: { spec: ControlSpec }) {
  const Comp = isBare(spec) ? BareFace : Face;
  return (
    <Comp
      spec={spec}
      extras={{
        onClick: (e) => {
          if ((spec.attrs as Record<string, unknown> | undefined)?.type === 'submit') e.preventDefault();
          if (!spec.disabled) void spec.action();
        },
      }}
      ariaLabel={spec.label}
      visible={spec.children ?? spec.label}
      flinch={null}
      safe
    />
  );
}

function TrollControl({ spec }: { spec: ControlSpec }) {
  const key = spec.trollKey;
  const view = useChaosSelector((s) => s.buttons[key]) as ButtonView | undefined;
  const reduced = useReducedMotionPref();
  const [el, setEl] = useState<HTMLElement | null>(null);
  const elRef = useRef<HTMLElement | null>(null);
  const pointerType = useRef<Modality>('mouse');
  const widthRef = useRef(240);
  const pressTimer = useRef(0);
  const specRef = useRef(spec);
  specRef.current = spec;

  const setRef = useCallback((node: HTMLElement | null) => {
    elRef.current = node;
    setEl(node);
  }, []);

  useEffect(() => chaos.mountButton({ key, kind: spec.kind, essential: spec.essential }), [key, spec.kind, spec.essential]);

  useLayoutEffect(() => {
    if (el && el.offsetWidth > 0) widthRef.current = el.offsetWidth;
  });

  const ctxFor = useCallback(
    (modality: Modality, e?: { clientX: number; clientY: number }) => {
      const s = specRef.current;
      return {
        key: s.trollKey,
        kind: s.kind,
        essential: s.essential,
        el: elRef.current,
        modality,
        partners: s.partners,
        pointer: e ? { x: e.clientX, y: e.clientY } : null,
      };
    },
    [],
  );

  const flinch = useFlinchColour(view?.flinch ?? null);
  const progress = useChaosSelector((s) => (view?.strip ? s.progress[view.strip] : undefined));

  const printed = printedText(spec);
  const { label: shownLabel, proofOn } = useProofTiming(view);
  const override = view?.flinch?.label ?? view?.jealous?.label ?? view?.safety?.label ?? shownLabel;
  const showsOverride = override !== null && printed !== null && override !== printed;
  const visible: ReactNode = showsOverride ? override : (spec.children ?? spec.label);
  const ariaLabel = showsOverride ? `${spec.label} (${override})` : spec.label;

  const extras: Partial<FaceExtras> = {
    ref: setRef,
    onClick: (e) => {
      if ((spec.attrs as Record<string, unknown> | undefined)?.type === 'submit') e.preventDefault();
      if (spec.disabled) return;
      const keyboard = e.detail === 0;
      const modality: Modality = keyboard ? 'keyboard' : pointerType.current;
      void chaos.interact({
        ...ctxFor(modality, keyboard ? undefined : e),
        action: spec.action,
      });
    },
    onPointerDown: (e) => {
      pointerType.current = (e.pointerType === 'touch' ? 'touch' : e.pointerType === 'pen' ? 'pen' : 'mouse') as Modality;
      if (e.pointerType === 'touch') {
        window.clearTimeout(pressTimer.current);
        pressTimer.current = window.setTimeout(() => chaos.hover(ctxFor('touch', e)), 550);
      }
    },
    onPointerUp: () => window.clearTimeout(pressTimer.current),
    onPointerCancel: () => window.clearTimeout(pressTimer.current),
    onPointerEnter: (e) => {
      if (e.pointerType === 'touch' || spec.disabled) return;
      pointerType.current = e.pointerType === 'pen' ? 'pen' : 'mouse';
      chaos.hover(ctxFor(pointerType.current, e));
    },
    onPointerLeave: (e) => {
      if (e.pointerType === 'touch') return;
      chaos.hoverEnd(key);
    },
    onFocus: () => {
      const node = elRef.current;
      if (node && node.matches(':focus-visible') && !spec.disabled) chaos.hover(ctxFor('keyboard'));
    },
    onBlur: () => chaos.hoverEnd(key),
  };

  useEffect(() => () => window.clearTimeout(pressTimer.current), []);

  const cut = useCutOutline(el, view?.dodge ?? null);
  const decoyRect = useDecoyRect(el, view?.decoy ?? null);

  // One transform: dodge, swap, ladder scale, wobble, vanish.
  const transform = useMemo(() => {
    if (!view) return undefined;
    const parts: string[] = [];
    if (view.vanished) parts.push('perspective(600px) rotateX(90deg)');
    if (view.dodge) parts.push(`translate(${view.dodge.x}px, ${view.dodge.y}px)`);
    if (view.decoy && decoyRect) parts.push(`translate(0px, ${decoyRect.shift}px)`);
    if (view.swap) parts.push(`translate(${view.swap.dx}px, ${view.swap.dy}px)`);
    if (view.scale !== 1) parts.push(`scale(${view.scale})`);
    if (view.wobble && !reduced) parts.push(`rotate(${view.wobble.deg}deg)`);
    if (view.jealous && !reduced) parts.push('rotate(-2deg)');
    return parts.length ? parts.join(' ') : undefined;
  }, [view, reduced, decoyRect]);

  const style: CSSProperties = {
    transform,
    transition: view?.dodge
      ? 'transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)'
      : view?.swap
        ? 'transform 420ms cubic-bezier(0.45, 0, 0.2, 1)'
        : view?.vanished
          ? 'transform 260ms ease-in'
          : 'transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)',
    zIndex: view?.swap || view?.dodge || view?.decoy ? 6 : undefined,
    cursor: view?.dodgeArmed ? 'var(--cursor-mitten, pointer)' : undefined,
    outline: view?.wobble && reduced ? '2px solid var(--color-brick)' : undefined,
  };

  const proofTone = proofToneFor(spec);
  const labelOverlay = view?.proof ? (
    <ProofCorrection from={view.proof.from ?? printed ?? spec.label} to={view.proof.to} show={proofOn} tone={proofTone} />
  ) : null;

  const data: Record<string, string | number | undefined> = {
    'data-dodge': view?.dodge ? 1 : undefined,
    'data-vanished': view?.vanished ? 1 : undefined,
    'data-ladder': view && view.ladder > 0 ? view.ladder : undefined,
    'data-flinch': flinch ?? undefined,
  };

  // Focus survives B08: if the button held focus when the strip replaced it, it gets focus back afterwards.
  const stripOn = Boolean(view?.strip && progress);
  const hadFocus = useRef(false);
  const wasStrip = useRef(false);
  if (stripOn && !wasStrip.current) hadFocus.current = Boolean(elRef.current && document.activeElement === elRef.current);
  useEffect(() => {
    if (wasStrip.current && !stripOn && hadFocus.current) {
      hadFocus.current = false;
      requestAnimationFrame(() => elRef.current?.focus({ preventScroll: true }));
    }
    wasStrip.current = stripOn;
  }, [stripOn]);

  // B08: the button becomes a mini press strip. Cancel aborts the run and keeps form data.
  if (view?.strip && progress) {
    return (
      <span className="np-troll-strip" data-troll-key={key} data-strip="1" style={{ display: 'inline-block', width: widthRef.current, maxWidth: '100%' }}>
        <PressStrip
          value={progress.value}
          phase={progress.phase === 'backslide' ? 'climb' : progress.phase}
          ariaLabel={spec.label}
          label={printed ?? undefined}
          status={progress.line}
          hangElapsedMs={progress.hangElapsedMs}
          onCancel={() => chaos.cancelProgress(progress.id)}
          width="100%"
        />
      </span>
    );
  }

  const Comp = isBare(spec) ? BareFace : Face;
  return (
    <>
      <Comp
        spec={spec}
        extras={extras}
        ariaLabel={ariaLabel}
        visible={visible}
        labelOverlay={labelOverlay}
        overlay={null}
        style={style}
        className={cx(view?.jealous && 'is-jealous', view?.safety && 'has-catch')}
        flinch={flinch}
        busy={view?.busy}
        data={data}
      />
      <TrollFx trollKey={key} el={el} view={view} cut={cut} decoyRect={decoyRect} />
    </>
  );
}

function proofToneFor(spec: ControlSpec): 'light' | 'dark' | 'burgundy' {
  const look = (spec.look ?? {}) as Look;
  if (spec.variant === 'ticket') return (look.variant as string | undefined) === 'gold' ? 'burgundy' : 'dark';
  if (spec.variant === 'stamp') return look.variant === 'solid' ? 'dark' : 'light';
  if (spec.variant === 'key') return look.tone === 'ivory' ? 'light' : 'dark';
  if (spec.variant === 'sign' || spec.variant === 'enamel') return 'dark';
  if (spec.variant === 'plate' || spec.variant === 'tag') return 'burgundy';
  return 'light';
}

/**
 * B02: the printed label changes 400 ms after the correction starts, and the red pencil marks are rubbed
 * out about 1.6 s later (hero ladder steps persist in the view, but the marks must not).
 */
function useProofTiming(view: ButtonView | undefined): { label: string | null; proofOn: boolean } {
  const target = view?.label ?? null;
  const pn = view?.proof?.n ?? 0;
  const [label, setLabel] = useState<string | null>(target);
  const [proofOn, setProofOn] = useState(false);
  useEffect(() => {
    if (!pn) {
      setLabel(target);
      setProofOn(false);
      return;
    }
    setProofOn(true);
    const a = window.setTimeout(() => setLabel(target), 400);
    const b = window.setTimeout(() => setProofOn(false), 1800);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pn, target]);
  return { label, proofOn: proofOn && pn > 0 };
}

/** Hero ladder step 1 on touch: where the ticket sat when the paper decoy appeared (the ticket slides below it). */
type DecoyRect = RectLike & { shift: number };

function useDecoyRect(el: HTMLElement | null, decoy: ButtonView['decoy']): DecoyRect | null {
  const [rect, setRect] = useState<DecoyRect | null>(null);
  const on = decoy !== null;
  useLayoutEffect(() => {
    if (!on || !el) {
      setRect(null);
      return;
    }
    setRect((prev) => {
      if (prev) return prev;
      const r = el.getBoundingClientRect();
      // The real ticket slides below the decoy when there is room above the dock, else above it.
      const gap = r.height + 22;
      const below = window.innerHeight - 100 - r.bottom >= gap;
      return { left: r.left, top: r.top + window.scrollY, width: r.width, height: r.height, shift: below ? gap : -gap };
    });
  }, [on, el]);
  return rect;
}

/** B01: the dashed "cut here" outline left where the control was (700 ms). */
function useCutOutline(el: HTMLElement | null, dodge: ButtonView['dodge']): RectLike | null {
  const [cut, setCut] = useState<RectLike | null>(null);
  const n = dodge?.n ?? 0;
  const lastN = useRef(0);
  useLayoutEffect(() => {
    if (!dodge || !el || n === lastN.current) return;
    lastN.current = n;
    const r = el.getBoundingClientRect();
    setCut({ left: r.left, top: r.top, width: r.width, height: r.height });
    const id = window.setTimeout(() => setCut(null), 700);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, el]);
  return cut;
}

function TrollFx({ trollKey, el, view, cut, decoyRect }: { trollKey: string; el: HTMLElement | null; view: ButtonView | undefined; cut: RectLike | null; decoyRect: DecoyRect | null }) {
  const reduced = useReducedMotionPref();
  const chip = useHold(view?.chip ?? null, 200);
  const laugh = useHold(view?.laugh ?? null, 150);
  const safety = view?.safety ?? null;
  const vanished = view?.vanished ?? null;
  const pretend = view?.pretend ?? null;
  const decoy = view?.decoy ?? null;

  // B09: a 30-piece paper burst as the DONE! stamp lands.
  const burstN = pretend?.stage === 'stamp' ? pretend.n : 0;
  useEffect(() => {
    if (!burstN || !el) return;
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 30);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstN]);

  return (
    <>
      {cut ? (
        <AnchoredFx el={null} frozen={cut} active className="np-cutline">
          <Icon name="scissors" size={18} />
        </AnchoredFx>
      ) : null}
      {vanished ? (
        <AnchoredFx el={el} active className="np-backin" data-fx="vanish">
          <span className="np-backin__card">
            <Icon name="time" size={16} />
            <span>{vanished.card}</span>
          </span>
          <span className="np-backin__peek">
            <Tinsel mood="smug" peek="top" size={48} detail="mini" />
            <span className="np-backin__say">{vanished.peek}</span>
          </span>
        </AnchoredFx>
      ) : null}
      {chip ? (
        <AnchoredFx el={el} active className="np-chip-anchor" data-fx="chip">
          <span className="np-chip" key={chip.n}>
            <span className="np-chip__twine" />
            <span className="np-chip__tag">{chip.text}</span>
          </span>
        </AnchoredFx>
      ) : null}
      {laugh ? (
        <AnchoredFx el={el} active className="np-laugh-anchor" data-fx="laugh">
          <span className="np-laugh" key={laugh.n}>
            <Tinsel mood="snicker" peek="left" size={48} detail="mini" />
            <span className="np-laugh__ha">{laugh.text}</span>
          </span>
        </AnchoredFx>
      ) : null}
      {safety ? (
        <AnchoredFx el={el} active className="np-safety-anchor" data-fx="safety">
          <span className={cx('np-safety', reduced && 'is-reduced')} key={safety.n}>
            <span className="np-safety__plate">SAFETY</span>
          </span>
        </AnchoredFx>
      ) : null}
      {pretend && pretend.stage !== 'real' ? (
        <AnchoredFx el={el} active className="np-pretend-anchor" data-fx="pretend">
          <span className="np-pretend" key={pretend.n} data-stage={pretend.stage}>
            <span className="np-pretend__stamp">{pretend.stamp}</span>
            {pretend.stage === 'struck' ? <span className="np-pretend__struck">{pretend.struck}</span> : null}
          </span>
        </AnchoredFx>
      ) : null}
      {decoy ? (
        <AnchoredFx el={el} frozen={decoyRect} absolute active className="np-decoy-anchor" data-fx="decoy" style={{ pointerEvents: 'auto' }}>
          <span className="np-decoy" key={decoy.n} onClick={() => chaos.decoyClick(trollKey)}>
            <span className="np-decoy__paper">{decoy.label}</span>
            {decoy.chip ? <span className="np-decoy__chip">{decoy.chip}</span> : null}
          </span>
        </AnchoredFx>
      ) : null}
      {view?.swap ? (
        <AnchoredFx el={el} active className="np-swapstrokes" data-fx="swap">
          <span className="np-swapstrokes__s" />
          <span className="np-swapstrokes__s" />
          <span className="np-swapstrokes__s" />
        </AnchoredFx>
      ) : null}
      <Tooltip el={el} view={view} />
    </>
  );
}

/** V10 fake museum-label tooltip: the engine decides when; the ui-kit draws the card. */
function Tooltip({ el, view }: { el: HTMLElement | null; view: ButtonView | undefined }) {
  const tip = view?.tooltip ?? null;
  return tip ? (
    <MuseumLabel open anchor={el} placement="bottom">
      {tip.text}
    </MuseumLabel>
  ) : null;
}

export function TrollButton({ spec }: { spec: ControlSpec }) {
  return spec.safe ? <SafeControl spec={spec} /> : <TrollControl spec={spec} />;
}
