import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Control } from '../kit';
import { useIsMobile } from '../../core/motion';
import { Awning } from '../../art/scenes/emporium/Awning';
import { ShopSign } from '../../art/scenes/emporium/ShopSign';
import { ShelfBracket, ShelfPlank } from '../../art/scenes/emporium/Shelf';
import { Floorboards, ShopRulesSign } from '../../art/scenes/emporium/ShopFixtures';
import { PRODUCTS, shelfProducts, type Product, type ProductId, type ShelfId } from '../../data/copy/products';
import { L04_PLAN, SHOP_LABELS, type SoldOutState } from '../../data/copy/shop';
import { CartReceipt, CheckoutForm, FinalReceipt } from './Receipt';
import { CounterBar } from './CounterBar';
import { ProductUnit } from './ProductUnit';
import { ReceiptRollLoader } from './ReceiptRollLoader';
import { Register } from './Register';
import { shownPercent, type RoomLoaderView } from './loader';
import { cartCount, cartSubtotal, type Cart, type ShopServices } from './services';

/*
 * Chapter IV, "Tinsel and Sons Toy Emporium" (spec 8.4). A standalone room: the engine drives the troll
 * visuals through props, and every engine effect goes through `services`. Trollable controls render through
 * <Control/> (shop:wrap:<id>, shop:notify:spirit, shop:continue, shop:checkout).
 */

export interface ShopTrollState {
  /** The SOLD OUT banner across the sign: pasted on entry, peeling when Tinsel lifts a corner, off once torn away. */
  soldOut?: SoldOutState;
  /** Entry script +3.5 s: every price tag flips over on its string for 1.5 s. */
  tagsFlipped?: boolean;
  /** SP2: the item hops to another shelf (600 ms arc) the first time you try to wrap it. null sends it home. */
  hop?: { id: ProductId; toShelf: ShelfId } | null;
  /** SP2: the item-count flags lie for 950 ms ("404", "-2", "3.5", "many"). null shows the truth. */
  countLie?: string | null;
  /** SP4: the next pull of the till drawer rattles 2 px and stays shut; the pull after that opens it. */
  drawerJam?: boolean;
}

export interface ShopViewProps extends ShopTrollState {
  services: ShopServices;
  /** Force a composition (galleries). Default follows the viewport: phones below 768 px. */
  layout?: 'auto' | 'desktop' | 'mobile';
  className?: string;
}

type TrayMode =
  | { kind: 'cart' }
  | { kind: 'form'; step: 0 | 1 | 2 }
  | { kind: 'loading'; view: RoomLoaderView }
  | { kind: 'final'; items: number };

const SHELVES: { id: ShelfId; width: string; tilt: number; align: 'left' | 'right'; vacancy: number }[] = [
  { id: 1, width: '62%', tilt: -1, align: 'left', vacancy: 0.5 },
  { id: 2, width: '78%', tilt: 1.2, align: 'right', vacancy: 0.665 },
  { id: 3, width: '54%', tilt: -0.6, align: 'left', vacancy: 0.48 },
];

const START_VIEW: RoomLoaderView = { value: 0, phase: 'climb', line: L04_PLAN.climbLines[0], hangElapsedMs: 0, twitch: false, title: L04_PLAN.title };

export function ShopView({
  services,
  soldOut = 'pasted',
  tagsFlipped = false,
  hop = null,
  countLie = null,
  drawerJam = false,
  layout = 'auto',
  className,
}: ShopViewProps) {
  const isPhone = useIsMobile();
  const mobile = layout === 'mobile' || (layout === 'auto' && isPhone);
  const svc = useRef(services);
  useEffect(() => {
    svc.current = services;
  });

  /* ---------------------------------------------------------------- cart */
  const [cart, setCart] = useState<Cart>(() => services.loadCart());
  const cartRef = useRef(cart);
  const commitCart = useCallback((next: Cart) => {
    cartRef.current = next;
    setCart(next);
    svc.current.saveCart(next);
  }, []);

  const wrap = useCallback(
    async (id: ProductId) => {
      if (svc.current.guardWrap && !(await svc.current.guardWrap(id))) return;
      const now = cartRef.current;
      const next: Cart = { ...now, [id]: Math.min(99, (now[id] ?? 0) + 1) };
      commitCart(next);
      svc.current.sound('coin');
      svc.current.wrapped(id, next);
    },
    [commitCart],
  );

  const remove = useCallback(
    async (p: Product) => {
      const ok = await svc.current.confirmRemove(p);
      if (!ok) return;
      const next: Cart = { ...cartRef.current };
      delete next[p.id];
      commitCart(next);
    },
    [commitCart],
  );

  /* ---------------------------------------------------------------- drawer and checkout */
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<TrayMode>({ kind: 'cart' });
  const [rattle, setRattle] = useState(0);
  const jamSpent = useRef(false);
  const loading = useRef(false);
  const shelvesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerJam) jamSpent.current = false;
  }, [drawerJam]);

  useEffect(
    () => () => {
      if (loading.current) svc.current.cancelLoader();
    },
    [],
  );

  const pull = useCallback(() => {
    if (!open && drawerJam && !jamSpent.current) {
      jamSpent.current = true;
      setRattle((r) => r + 1);
      svc.current.sound('rattle');
      svc.current.drawerJammed();
      return;
    }
    svc.current.sound(open ? 'thunk' : 'ding');
    setOpen((o) => !o);
  }, [open, drawerJam]);

  const continueShopping = useCallback(() => {
    setOpen(false);
    setMode((m) => (m.kind === 'final' ? { kind: 'cart' } : m));
    shelvesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const startCheckout = useCallback(() => {
    if (loading.current) return;
    setOpen(true);
    setMode({ kind: 'form', step: 0 });
    svc.current.sound('ding');
  }, []);

  const runPayment = useCallback(async () => {
    loading.current = true;
    setMode({ kind: 'loading', view: START_VIEW });
    const outcome = await svc.current.runLoader(L04_PLAN, (view) => setMode((m) => (m.kind === 'loading' ? { kind: 'loading', view } : m)));
    loading.current = false;
    if (outcome === 'done') {
      const items = cartCount(cartRef.current);
      const total = cartSubtotal(cartRef.current);
      commitCart({});
      setMode({ kind: 'final', items });
      svc.current.sound('ding');
      svc.current.checkoutComplete({ items, total });
    } else {
      setMode({ kind: 'cart' });
    }
  }, [commitCart]);

  const answer = useCallback(
    (step: 0 | 1 | 2, yes: boolean) => {
      svc.current.checkoutStep(step, yes ? 'yes' : 'no');
      svc.current.sound('thunk');
      if (!yes) {
        setMode(step === 0 ? { kind: 'cart' } : { kind: 'form', step: (step - 1) as 0 | 1 });
        return;
      }
      if (step < 2) setMode({ kind: 'form', step: (step + 1) as 1 | 2 });
      else void runPayment();
    },
    [runPayment],
  );

  const cancelPayment = useCallback(() => svc.current.cancelLoader(), []);

  /* ---------------------------------------------------------------- the hop (desktop arc, phones re-shelve) */
  const bodyRefs = useRef<Partial<Record<ProductId, HTMLDivElement | null>>>({});
  const vacancyRefs = useRef<Partial<Record<ShelfId, HTMLDivElement | null>>>({});
  const [hopOffset, setHopOffset] = useState<{ id: ProductId; dx: number; dy: number } | null>(null);
  const hopOffsetRef = useRef(hopOffset);
  hopOffsetRef.current = hopOffset;

  useLayoutEffect(() => {
    if (!hop || mobile) {
      setHopOffset(null);
      return undefined;
    }
    const measure = () => {
      const body = bodyRefs.current[hop.id];
      const vac = vacancyRefs.current[hop.toShelf];
      const home = PRODUCTS.find((p) => p.id === hop.id)?.shelf;
      if (!body || !vac || !home) return;
      const cur = hopOffsetRef.current?.id === hop.id ? hopOffsetRef.current : { dx: 0, dy: 0 };
      const b = body.getBoundingClientRect();
      const v = vac.getBoundingClientRect();
      const sx = v.left + v.width / 2 - (b.left + b.width / 2 - cur.dx);
      const sy = v.top - (b.top - cur.dy);
      const t = (-(SHELVES.find((s) => s.id === home)?.tilt ?? 0) * Math.PI) / 180;
      setHopOffset({ id: hop.id, dx: Math.round(sx * Math.cos(t) - sy * Math.sin(t)), dy: Math.round(sx * Math.sin(t) + sy * Math.cos(t)) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [hop, mobile]);

  /* ---------------------------------------------------------------- derived */
  const count = cartCount(cart);
  const subtotal = cartSubtotal(cart);
  const busy = mode.kind === 'form' || mode.kind === 'loading';
  const flags = mode.kind === 'loading' ? `${shownPercent(mode.view)}%` : countLie ?? String(count);
  const flagsLabel = mode.kind === 'loading' ? 'PAID' : undefined;

  const continueCtl = (
    <Control
      trollKey="shop:continue"
      kind="secondary"
      variant="key"
      look={{ tone: 'cocoa', size: 'md' }}
      label="Continue shopping"
      partners={['shop:checkout']}
      disabled={busy}
      action={continueShopping}
    >
      {SHOP_LABELS.continueShopping}
    </Control>
  );
  const checkoutCtl = (
    <Control
      trollKey="shop:checkout"
      kind="cta"
      essential
      variant="enamel"
      look={{ colour: 'red', size: mobile ? 56 : 64, slip: SHOP_LABELS.ringItUp }}
      label={SHOP_LABELS.ringItUpAria}
      partners={['shop:continue']}
      disabled={busy}
      action={startCheckout}
    >
      {SHOP_LABELS.ringItUp}
    </Control>
  );

  const tray = (
    <div className="emp-tray" data-mode={mode.kind}>
      {mode.kind === 'cart' ? <CartReceipt cart={cart} onRemove={(p) => void remove(p)} busy={busy} /> : null}
      {mode.kind === 'form' ? (
        <CheckoutForm key={mode.step} step={mode.step} onYes={() => answer(mode.step, true)} onNo={() => answer(mode.step, false)} headingId={`emp-form-${mode.step}`} />
      ) : null}
      {mode.kind === 'loading' ? <ReceiptRollLoader view={mode.view} onCancel={cancelPayment} title={L04_PLAN.title} /> : null}
      {mode.kind === 'final' ? <FinalReceipt items={mode.items} onAgain={() => setMode({ kind: 'cart' })} /> : null}
      {mobile ? <div className="emp-tray__keys">{continueCtl}</div> : null}
    </div>
  );

  const renderUnit = (p: Product, where: 'shelf' | 'row', away = false) => (
    <ProductUnit
      key={`${p.id}${away ? '-away' : ''}`}
      product={p}
      qty={cart[p.id] ?? 0}
      layout={where}
      tagsFlipped={tagsFlipped}
      hop={!mobile && hopOffset?.id === p.id ? { dx: hopOffset.dx, dy: hopOffset.dy } : null}
      onWrap={() => void wrap(p.id)}
      onNotify={() => svc.current.notifyMe(p.id)}
      bodyRef={(el) => {
        bodyRefs.current[p.id] = el;
      }}
    />
  );

  return (
    <section className={className ? `emp-room ${className}` : 'emp-room'} data-layout={mobile ? 'mobile' : 'desktop'} aria-labelledby="emp-title">
      <div className="emp-front" data-proof-slot="8">
        <Awning scallops={mobile ? 5 : 9} className="emp-awning" />
        <ShopSign soldOut={soldOut} headingId="emp-title" onCreak={() => svc.current.sound('creak')} />
      </div>

      <div className="emp-floor">
        <div className="emp-shelves" ref={shelvesRef} data-dodge-bounds="">
          {SHELVES.map((s) => {
            const items = shelfProducts(s.id);
            const hopHere = mobile && hop && hop.toShelf === s.id ? PRODUCTS.find((p) => p.id === hop.id) : undefined;
            return (
              <div
                key={s.id}
                className="emp-shelf"
                data-shelf={s.id}
                data-align={s.align}
                style={{ '--shelf-w': s.width, '--shelf-tilt': `${s.tilt}deg` } as CSSProperties}
                {...(s.id === 1 ? { 'data-elf-perch': 'shop-shelf' } : null)}
                {...(s.id === 2 ? { 'data-proof-slot': '2' } : s.id === 3 ? { 'data-proof-slot': '3' } : null)}
                aria-label={SHOP_LABELS.shelfAria(s.id)}
                role="group"
              >
                <div className="emp-shelf__track">
                  <ShelfPlank className="emp-shelf__plank" seed={s.id} />
                  <ShelfBracket className="emp-shelf__bracket emp-shelf__bracket--l" />
                  <ShelfBracket className="emp-shelf__bracket emp-shelf__bracket--r" flip />
                  {mobile ? null : <ShelfBracket className="emp-shelf__bracket emp-shelf__bracket--m" />}
                  {items.map((p) =>
                    mobile && hop?.id === p.id && hop.toShelf !== s.id ? (
                      <div key={`${p.id}-ghost`} className="emp-item emp-item--ghost" data-layout="row">
                        <span className="emp-item__ghost" aria-hidden="true">
                          <span className="hand">{SHOP_LABELS.hopGhost}</span>
                        </span>
                      </div>
                    ) : (
                      renderUnit(p, mobile ? 'row' : 'shelf')
                    ),
                  )}
                  {hopHere ? renderUnit(hopHere, 'row', true) : null}
                  <div
                    className="emp-vacancy"
                    ref={(el) => {
                      vacancyRefs.current[s.id] = el;
                    }}
                    style={mobile ? undefined : ({ left: `${s.vacancy * 100}%` } as CSSProperties)}
                    aria-hidden="true"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {mobile ? null : (
          <aside className="emp-counter" aria-label="The till">
            <Register
              flags={flags}
              flagsLying={Boolean(countLie) && mode.kind !== 'loading'}
              flagsLabel={flagsLabel}
              total={mode.kind === 'final' ? 0 : subtotal}
              drawerOpen={open}
              rattle={rattle}
              onPull={pull}
            >
              {tray}
            </Register>
            <div className="emp-counter__keys">
              {continueCtl}
              {checkoutCtl}
            </div>
            <ShopRulesSign />
          </aside>
        )}
        {mobile ? <ShopRulesSign className="emp-rules--mobile" /> : null}
      </div>

      <Floorboards className="emp-boards" />

      {mobile ? (
        <CounterBar
          flags={flags}
          flagsLying={Boolean(countLie) && mode.kind !== 'loading'}
          flagsLabel={flagsLabel}
          count={count}
          total={mode.kind === 'final' ? 0 : subtotal}
          open={open}
          rattle={rattle}
          onToggle={pull}
          checkout={checkoutCtl}
        >
          {tray}
        </CounterBar>
      ) : null}
    </section>
  );
}
