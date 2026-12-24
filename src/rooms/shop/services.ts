import { devLog, wait } from '../../dev/devlog';
import { PRODUCTS, isProductId, type Product, type ProductId } from '../../data/copy/products';
import { mockProgress, type LoaderOutcome, type RoomLoaderPlan, type RoomLoaderView } from './loader';

/*
 * Ports for Chapter IV (W2a rule 3). The Shop never imports the engine: everything it needs from the engine
 * arrives through this interface. The wiring wave implements it on chaos (storage, progress, popups, sound,
 * achievements, Tinsel). mockShopServices is the gallery stand-in built on devLog.
 */

/** Wrapped items: product id to quantity (1 to 99). The Spirit can never be in the cart. */
export type Cart = Partial<Record<ProductId, number>>;

export type ShopSound = 'creak' | 'coin' | 'ding' | 'clunk' | 'rattle' | 'rustle' | 'tick' | 'thunk';

export interface ShopServices {
  /** Saved cart (local storage key 'cart'). Return it sanitised, or {} when there is none. */
  loadCart(): Cart;
  saveCart(cart: Cart): void;
  /**
   * Optional. Called when WRAP IT finally succeeds, before the cart changes. Return false to veto this wrap
   * (the item hopped to another shelf, or the visitor answered NEVER MIND to the sock confirmation).
   */
  guardWrap?(id: ProductId): boolean | Promise<boolean>;
  /** WRAP IT finally succeeded (after any troll). The engine may add rage, play the coin and show a tape. */
  wrapped(id: ProductId, cart: Cart): void;
  /** NOTIFY ME on the Spirit finally succeeded (after its B01 dodge): show the tape "We'll notify you never." */
  notifyMe(id: ProductId): void;
  /** Necessary confirm before taking an item out of the cart (destructive, never trolled). */
  confirmRemove(product: Product): Promise<boolean>;
  /** One of the three in-drawer Form S-1 screens was answered (0, 1, 2). */
  checkoutStep(step: number, answer: 'yes' | 'no'): void;
  /** L04: drive the receipt-roll loader. Resolve 'done' on completion, 'cancelled' after cancelLoader(). */
  runLoader(plan: RoomLoaderPlan, onUpdate: (view: RoomLoaderView) => void): Promise<LoaderOutcome>;
  /** The Cancel key under the receipt roll. Cancel never completes the payment; the cart is kept. */
  cancelLoader(): void;
  /** The final receipt printed: unlock window-shopper, complete shop:checkout, P07 review at +1.6 s, Tinsel's line. */
  checkoutComplete(summary: { items: number; total: number }): void;
  /** The till drawer rattled shut once (the engine marks the once-per-visit jam as spent and clears drawerJam). */
  drawerJammed(): void;
  /** Sound cues; the engine obeys MUTE. */
  sound(cue: ShopSound): void;
}

/** Keep only real, wrappable products with whole quantities 1 to 99. */
export function sanitiseCart(raw: unknown): Cart {
  const out: Cart = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!isProductId(k)) continue;
    const p = PRODUCTS.find((x) => x.id === k);
    if (!p || p.outOfStock) continue;
    if (typeof v === 'number' && Number.isInteger(v) && v > 0) out[k] = Math.min(99, v);
  }
  return out;
}

export function cartCount(cart: Cart): number {
  return Object.values(cart).reduce<number>((s, n) => s + (n ?? 0), 0);
}

export function cartSubtotal(cart: Cart): number {
  return PRODUCTS.reduce((s, p) => s + p.price * (cart[p.id] ?? 0), 0);
}

/** Gallery mocks: log what the engine would do, persist to sessionStorage, run the mock loader. */
export function createMockShopServices(opts: { storageKey?: string } = {}): ShopServices {
  const key = opts.storageKey ?? 'merrychaos:dev:cart';
  let ctrl: AbortController | null = null;
  return {
    loadCart() {
      try {
        return sanitiseCart(JSON.parse(sessionStorage.getItem(key) ?? '{}'));
      } catch {
        return {};
      }
    },
    saveCart(cart) {
      sessionStorage.setItem(key, JSON.stringify(cart));
      devLog.push(`storage: cart saved (${cartCount(cart)} items)`);
    },
    wrapped(id, cart) {
      devLog.push(`shop: wrapped ${id} (cart ${cartCount(cart)}) · sound coin`);
    },
    notifyMe(id) {
      devLog.push(`tape: WE’LL NOTIFY YOU NEVER STOP (${id})`);
    },
    async confirmRemove(product) {
      devLog.push(`confirm (necessary): take ${product.title} out of the cart? -> yes`);
      await wait(250);
      return true;
    },
    checkoutStep(step, answer) {
      devLog.push(`shop: Form S-1 copy ${step + 1} answered ${answer}`);
    },
    runLoader(plan, onUpdate) {
      ctrl?.abort();
      ctrl = new AbortController();
      devLog.push(`progress: ${plan.id} "${plan.title}"`);
      return mockProgress(plan, onUpdate, ctrl.signal).then((o) => {
        devLog.push(`progress: ${plan.id} ${o}`);
        return o;
      });
    },
    cancelLoader() {
      devLog.push('progress: cancel');
      ctrl?.abort();
    },
    checkoutComplete(summary) {
      devLog.push(`shop: checkout complete (${summary.items} items, total ${summary.total}) · unlock window-shopper · P07 at +1.6 s`);
    },
    drawerJammed() {
      devLog.push('shop: drawer jammed once (engine clears drawerJam)');
    },
    sound(cue) {
      devLog.push(`sound: ${cue}`);
    },
  };
}

export const mockShopServices: ShopServices = createMockShopServices();
