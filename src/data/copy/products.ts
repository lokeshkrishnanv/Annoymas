/*
 * Tinsel and Sons Toy Emporium: the seven products (spec 8.4). Owner: room-shop-advent.
 * Descriptions keep the v1 copy with every dash and emoji removed.
 * Prices are imaginary rupees. Render them with formatINR() so the sign can sit in <span class="cur">.
 */

export type ProductId = 'patience' | 'invisible-tree' | 'left-sock' | 'wifi' | 'self-wrap' | 'spirit' | 'peace';

/** Which drawing in src/art/scenes/emporium/ProductArt.tsx stands on the shelf. */
export type ProductArtId = 'patience-jar' | 'invisible-tree' | 'left-sock' | 'wifi-booster' | 'self-wrap' | 'spirit-bottle' | 'peace-clock';

export type ShelfId = 1 | 2 | 3;

/** What the price tag says when the tags flip on their strings (spec 8.4 entry script, +3.5 s). */
export interface FlipLabel {
  text: string;
  /** Prefix the text with a wrapped rupee sign, e.g. the infinity tag. */
  rupee?: boolean;
}

export interface Product {
  id: ProductId;
  title: string;
  /** Imaginary rupees. 0 for the Spirit. */
  price: number;
  art: ProductArtId;
  /** Which crooked shelf it stands on (desktop and mobile rows). */
  shelf: ShelfId;
  /** Centre of the item along its shelf on desktop, 0 to 1 of the plank length. */
  x: number;
  /** Order inside the shelf's mobile scroll row. */
  order: number;
  description: string;
  /** Tinsel's Shantell note on the price tag. */
  tagNote: string;
  tagMaterial: 'kraft' | 'ice';
  flip: FlipLabel;
  /** P06 question attached to WRAP IT (spec 10.6, "Add Santa's Left Sock to your cart? It is only the left one."). */
  confirmQuestion: string;
  /** A short joke the confirm or receipt may print. */
  confirmJoke: string;
  outOfStock?: boolean;
}

export const PRODUCTS: readonly Product[] = [
  {
    id: 'patience',
    title: 'Premium Christmas Patience',
    price: 999,
    art: 'patience-jar',
    shelf: 1,
    x: 0.27,
    order: 0,
    description: 'Hand-harvested from the calmest elf at the North Pole. One jar lasts approximately four popups.',
    tagNote: 'lasts 4 popups',
    tagMaterial: 'kraft',
    flip: { text: 'your patience' },
    confirmQuestion: 'Add Premium Christmas Patience to your cart? Please wait while you decide.',
    confirmJoke: 'Patience not included with purchase of patience.',
  },
  {
    id: 'left-sock',
    title: 'Santa’s Left Sock',
    price: 299,
    art: 'left-sock',
    shelf: 1,
    x: 0.74,
    order: 1,
    description: 'Worn once. Washed never. The right sock is in a private collection and is not for sale.',
    tagNote: 'left only',
    tagMaterial: 'kraft',
    flip: { text: '3 cookies' },
    confirmQuestion: 'Add Santa’s Left Sock to your cart? It is only the left one.',
    confirmJoke: 'Did you want the right one? We don’t have the right one.',
  },
  {
    id: 'wifi',
    title: 'Reindeer WiFi Booster',
    price: 1999,
    art: 'wifi-booster',
    shelf: 2,
    x: 0.17,
    order: 0,
    description: 'Antler-grade antennas. Boosts your signal by 0% but makes your router look incredible.',
    tagNote: '0 bars',
    tagMaterial: 'kraft',
    flip: { text: '∞', rupee: true },
    confirmQuestion: 'Add the Reindeer WiFi Booster to your cart? Rudolph has not agreed to this.',
    confirmJoke: 'Rudolph has not consented to this product.',
  },
  {
    id: 'self-wrap',
    title: 'Self-Wrapping Gift',
    price: 799,
    art: 'self-wrap',
    shelf: 2,
    x: 0.5,
    order: 1,
    description: 'Wraps itself. Unwraps itself. Wraps itself again. Has commitment issues.',
    tagNote: 'hold still',
    tagMaterial: 'kraft',
    flip: { text: '1 favour' },
    confirmQuestion: 'Add the Self-Wrapping Gift to your cart? It may wrap itself first.',
    confirmJoke: 'It may wrap itself before you finish checking out.',
  },
  {
    id: 'spirit',
    title: 'Bottle of Christmas Spirit',
    price: 0,
    art: 'spirit-bottle',
    shelf: 2,
    x: 0.83,
    order: 2,
    description: 'Free, priceless, and permanently sold out. The elves drank it at the office party.',
    tagNote: 'never in stock',
    tagMaterial: 'kraft',
    flip: { text: '3 cookies' },
    confirmQuestion: 'The Christmas Spirit is sold out. Would you like to be notified never?',
    confirmJoke: 'Christmas spirit must be found, not bought. Ugh, how wholesome.',
    outOfStock: true,
  },
  {
    id: 'peace',
    title: 'One Hour of Peace',
    price: 9999,
    art: 'peace-clock',
    shelf: 3,
    x: 0.3,
    order: 0,
    description: 'Sixty uninterrupted minutes. No popups. No elves. Delivery date: never.',
    tagNote: 'delivery: never',
    tagMaterial: 'ice',
    flip: { text: '∞', rupee: true },
    confirmQuestion: 'Add One Hour of Peace to your cart? This question is part of the hour.',
    confirmJoke: 'Ironically, this confirmation is interrupting your peace.',
  },
  {
    id: 'invisible-tree',
    title: 'Invisible Christmas Tree',
    price: 4999,
    art: 'invisible-tree',
    shelf: 3,
    x: 0.76,
    order: 1,
    description: 'Zero needles. Zero mess. Zero tree. Our most minimalist décor yet. Assembly instructions also invisible.',
    tagNote: 'trust us',
    tagMaterial: 'kraft',
    flip: { text: '1 favour' },
    confirmQuestion: 'Add the Invisible Christmas Tree to your cart? You will not be able to see it. That is the point.',
    confirmJoke: 'You will not be able to see what you bought. That is the point.',
  },
];

export const PRODUCT_IDS: readonly ProductId[] = PRODUCTS.map((p) => p.id);

export function productById(id: ProductId): Product {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown product ${id}`);
  return p;
}

export function isProductId(v: unknown): v is ProductId {
  return typeof v === 'string' && (PRODUCT_IDS as readonly string[]).includes(v);
}

/** Products on one shelf, in their mobile row order. */
export function shelfProducts(shelf: ShelfId): Product[] {
  return PRODUCTS.filter((p) => p.shelf === shelf).sort((a, b) => a.order - b.order);
}

/**
 * Spec 3.1: the rupee sign exists only in Libre Franklin and Shantell, so it is returned separately
 * and every price renders as <span class="cur">{symbol}</span>{amount}.
 * formatINR(4999) gives the symbol plus '4,999'; formatINR(0, { paise: true }) gives '0.00'.
 */
export function formatINR(n: number, opts: { paise?: boolean } = {}): { symbol: string; amount: string } {
  const safe = Number.isFinite(n) ? n : 0;
  const amount = opts.paise
    ? safe.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.round(safe).toLocaleString('en-IN');
  return { symbol: String.fromCharCode(0x20b9), amount };
}
