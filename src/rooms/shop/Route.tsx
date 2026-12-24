import { useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useChaos, useSignal } from '../../core/engine';
import type { InterstitialView, ProgressView } from '../../core/engine';
import type { SoundName } from '../../core/SoundManager';
import { load, save } from '../../core/storage';
import { REGISTER_COPY, SHOP_ENGINE_COPY, type SoldOutState } from '../../data/copy/shop';
import { productById, type ProductId, type ShelfId } from '../../data/copy/products';
import { ShopView } from './ShopView';
import { cartCount, sanitiseCart, type ShopServices, type ShopSound } from './services';

/*
 * Chapter IV wiring (spec 8.4). The room stays presentational: this route owns the troll state props and
 * implements ShopServices on the engine. Entry script (line, tag flip, 0% OFF tag), the N03 blind and every
 * generic WRAP IT / RING IT UP troll are engine-run; the hop, the sock confirmation, the lying count flags and
 * the drawer jam are room-drawn and live here.
 */

const SOUND: Record<ShopSound, SoundName> = { creak: 'creak', coin: 'coin', ding: 'ding', clunk: 'clunk', rattle: 'clack', rustle: 'rustle', tick: 'tick', thunk: 'thunk' };

const HOP_HOME_MS = 6000;
const COUNT_LIE_MS = 950;
const SOCK_QUESTION = 'Add Santa’s Left Sock to your cart? It is only the left one.';

type N03View = Extract<InterstitialView, { id: 'N03' }>;

function selectN03(s: { interstitial: InterstitialView | null }): N03View | null {
  return s.interstitial && s.interstitial.id === 'N03' ? (s.interstitial as N03View) : null;
}

export default function ShopRoute() {
  const tagsFlipped = useSignal('shop:tags-flip') !== null;
  const n03 = useChaos(selectN03);

  /* ---- the SOLD OUT banner: peels with the N03 blind, or by itself after a while on later visits ---- */
  const [soldOut, setSoldOut] = useState<SoldOutState>('pasted');
  const sawBlind = useRef(false);
  useEffect(() => {
    if (n03) sawBlind.current = true;
    if (n03?.peeled) setSoldOut('off');
    else if (n03 && n03.lifted > 0) setSoldOut('peeling');
    else if (!n03 && sawBlind.current) setSoldOut('off');
  }, [n03]);
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      if (!sawBlind.current) setSoldOut((s) => (s === 'pasted' ? 'peeling' : s));
    }, 5200);
    const t2 = window.setTimeout(() => {
      if (!sawBlind.current) setSoldOut('off');
    }, 6600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  /* ---- room-drawn troll state ---- */
  const [hop, setHop] = useState<{ id: ProductId; toShelf: ShelfId } | null>(null);
  const [countLie, setCountLie] = useState<string | null>(null);
  const [drawerJam, setDrawerJam] = useState(true);
  const hopSpent = useRef(false);
  const wraps = useRef(0);
  const loaderRun = useRef<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    },
    [],
  );
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const services = useMemo<ShopServices>(
    () => ({
      loadCart: () => sanitiseCart(load<Record<string, unknown>>('cart', {})),
      saveCart: (cart) => save('cart', cart),
      guardWrap: async (id) => {
        const p = productById(id);
        if (!hopSpent.current && id !== 'spirit') {
          hopSpent.current = true;
          const toShelf = ((p.shelf % 3) + 1) as ShelfId;
          setHop({ id, toShelf });
          chaos.sfx('boing');
          chaos.elfSay(SHOP_ENGINE_COPY.hopElf, { mood: 'snicker' });
          later(() => setHop(null), HOP_HOME_MS);
          return false;
        }
        if (id === 'left-sock') {
          const ok = await chaos.confirmUnnecessary({ question: SOCK_QUESTION, yes: SHOP_ENGINE_COPY.p06Actions[0], no: SHOP_ENGINE_COPY.p06Actions[1] });
          if (!ok) {
            chaos.tape(SHOP_ENGINE_COPY.cartUnchanged);
            return false;
          }
        }
        return true;
      },
      wrapped: (_id, cart) => {
        wraps.current += 1;
        if (wraps.current % 2 === 1 && cartCount(cart) > 0) {
          const lies = REGISTER_COPY.lyingCounts;
          setCountLie(lies[(wraps.current >> 1) % lies.length]);
          later(() => setCountLie(null), COUNT_LIE_MS);
        }
      },
      notifyMe: () => {
        chaos.tape('WE’LL NOTIFY YOU NEVER STOP');
      },
      confirmRemove: (product) =>
        chaos.confirmNecessary({ question: `Take ${product.title} out of the cart? You can wrap it again later.`, yes: 'TAKE IT OUT', no: 'KEEP IT' }),
      checkoutStep: () => undefined,
      runLoader: (plan, onUpdate) =>
        chaos.progress(
          {
            id: 'L04',
            surface: 'inline',
            title: plan.title,
            climbLines: plan.climbLines,
            hangLines: plan.hangLines,
            result: plan.result,
            backslide: plan.backslide,
          },
          {
            onUpdate: (v: ProgressView) => {
              loaderRun.current = v.id;
              onUpdate(v);
            },
          },
        ),
      cancelLoader: () => {
        if (loaderRun.current) chaos.cancelProgress(loaderRun.current);
      },
      checkoutComplete: () => {
        chaos.flowSuccess('order', { body: SHOP_ENGINE_COPY.review.question, actions: [...SHOP_ENGINE_COPY.review.actions] });
        chaos.elfSay(SHOP_ENGINE_COPY.checkoutElf, { mood: 'smug' });
      },
      drawerJammed: () => {
        setDrawerJam(false);
        chaos.elfSay(SHOP_ENGINE_COPY.jamElf, { mood: 'bored' });
      },
      sound: (cue) => chaos.sfx(SOUND[cue]),
    }),
    [],
  );

  return <ShopView services={services} soldOut={soldOut} tagsFlipped={tagsFlipped} hop={hop} countLie={countLie} drawerJam={drawerJam} />;
}
