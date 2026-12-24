/*
 * Chapter IV copy: Tinsel and Sons Toy Emporium (spec 8.4, 10.6, 10.12). Owner: room-shop-advent.
 * British spelling, no dashes, no emoji, typographic apostrophes. Uppercase only on signs, stamps, keys and receipts.
 * Rupee signs are never written into these strings: components render <span class="cur">₹</span> themselves.
 */

export const SHOP_CHAPTER = { numeral: 'IV', label: 'Gift Shop', room: 'Tinsel and Sons Toy Emporium', page: 'p. 33' } as const;

export const SHOP_SIGN = {
  /** Ultra on walnut. Two lines on narrow screens (critic #6: 'TOY EMPORIUM' is 546 px wide at 56 px). */
  title: 'TOY EMPORIUM',
  titleLines: ['TOY', 'EMPORIUM'] as const,
  subline: 'Tinsel and Sons · Est. 1725 · Nothing is for sale',
  /** The pasted paper banner across the sign (spec 3.4). */
  banner: 'SOLD OUT',
  bannerSmall: 'everything',
} as const;

export const SHOP_RULES = {
  title: 'SHOP RULES',
  lines: ['FREE SHIPPING ON ORDERS THAT NEVER SHIP', 'RETURNS ACCEPTED FROM 26 DEC, NEVER PROCESSED', 'ALL PRICES IN IMAGINARY RUPEES'] as const,
} as const;

export const SHOP_LABELS = {
  wrap: 'WRAP IT',
  /** Accessible name of WRAP IT (truthful, never trolled). */
  wrapAria: (title: string) => `Wrap ${title}`,
  wrapped: 'wrapped',
  notify: 'NOTIFY ME',
  notifyAria: 'Notify me when the Christmas Spirit is back',
  notifyReply: 'We’ll notify you never.',
  continueShopping: 'CONTINUE SHOPPING',
  ringItUp: 'RING IT UP',
  ringItUpAria: 'Ring it up',
  drawerOpen: 'Open the till drawer',
  drawerClose: 'Close the till drawer',
  drawerPull: 'PULL',
  remove: (title: string) => `Take ${title} out of the cart`,
  removeConfirm: (title: string) => `Take ${title} out of the cart? You can wrap it again later.`,
  shelfAria: (n: number) => `Shelf ${n}`,
  vacancy: 'space for stock',
  hopped: 'It hopped. Items here have legs.',
  /** The item that hopped leaves a dusty outline behind. */
  hopGhost: 'was here',
} as const;

export const REGISTER_COPY = {
  crest: 'TINSEL & SONS',
  maker: 'North Pole Till Co.',
  flagsLabel: 'ITEMS',
  /** The lying item-count flag (spec 8.4, 950 ms). */
  lyingCounts: ['404', '-2', '3.5', 'many'] as const,
  /** Decorative typewriter keys on the till (not controls). */
  keys: ['1', '2', '3', '5', '10', '20', '50', '100', 'NO SALE', 'ELF'] as const,
  jam: 'JAMMED',
  jamNote: 'it does this',
  counterBar: 'Counter',
  counterItems: (n: number) => (n === 1 ? '1 item' : `${n} items`),
  receiptToggle: 'Show the receipt',
  receiptHide: 'Hide the receipt',
} as const;

export const RECEIPT_COPY = {
  header: 'TINSEL AND SONS',
  header2: 'TOY EMPORIUM',
  sub: 'Est. 1725 · Receipt No. 0047',
  cols: { qty: 'QTY', item: 'ITEM' },
  empty: 'NOTHING WRAPPED YET.',
  emptyNote: 'Much like the Bottle of Christmas Spirit.',
  subtotal: 'SUBTOTAL',
  fee: 'ELF HANDLING',
  feeAmount: 49,
  discount: 'FESTIVE DISCOUNT',
  discountAmount: '100%',
  total: 'TOTAL',
  honest: 'Not a real shop. No payment details are ever asked for.',
  /** The final receipt (spec 8.4 SP5). */
  final: {
    title: 'PAID. NOTHING.',
    total: 'TOTAL',
    saved: 'YOU SAVED: EVERYTHING',
    refunds: 'NO REFUNDS ON NOTHING',
    delivery: 'ESTIMATED DELIVERY: NEXT CHRISTMAS',
    thanks: 'Thank you for shopping at Tinsel and Sons.',
    again: 'START A NEW RECEIPT',
  },
} as const;

/** The three in-drawer Form S-1 screens (spec 8.4 SP5). */
export const CHECKOUT_FORMS = [
  { number: 'FORM S-1', copy: 'Copy 1 of 3 (white)', question: 'Are you sure you want to purchase this?', yes: 'YES, I’M SURE', no: 'LET ME RECONSIDER' },
  { number: 'FORM S-1', copy: 'Copy 2 of 3 (buff)', question: 'Are you financially prepared for this?', yes: 'EMOTIONALLY, YES', no: 'BACK' },
  { number: 'FORM S-1', copy: 'Copy 3 of 3 (pink)', question: 'Have you informed Santa?', yes: 'SANTA KNOWS', no: 'BACK' },
] as const;

export const CHECKOUT_AGENCY = 'North Pole Bureau of Imaginary Purchases';
export const CHECKOUT_OFFICE_USE = 'Office use only';

/** L04 (spec 10.12): inline, register drawer, every checkout. Hang lines never mention another number. */
export const L04_PLAN = {
  id: 'L04',
  surface: 'inline',
  title: 'Processing your imaginary payment',
  climbLines: ['Contacting the Bank of the North Pole...', 'Counting imaginary money...', 'Converting rupees into cookies...'],
  hangLines: ['Restocking nothing.', 'Paper jam. Tinsel is looking into it.', 'The receipt roll refuses to feed.', 'Hitting it with a spanner.', 'Waiting for the ink to feel ready.'],
  result: 'Printed. Paid nothing.',
  backslide: true,
} as const;

export const LOADER_RECEIPT = {
  heading: 'PROCESSING',
  stopwatch: 'TIME AT 99%',
  cancel: 'Cancel',
  cancelAria: 'Cancel the payment and keep the cart',
  jamTab: 'JAM',
} as const;

/** Engine copy the wiring wave hands to popups, tapes and Tinsel (spec 8.4 annoyances). */
export const SHOP_ENGINE_COPY = {
  entryElf: 'Welcome to the shop. Please touch everything. I get commission.',
  /** +6.0 s tag popup. */
  todayOnly: { title: 'TODAY ONLY! 0% OFF EVERYTHING', actions: ['INCREDIBLE', 'IS IT?'] as const },
  /** SP2 B09 copy for WRAP IT. */
  b09: ['Wrapped! For someone else.', 'Fine. Wrapped for you.'] as const,
  /** P06 actions for WRAP IT. */
  p06Actions: ['ADD IT', 'NEVER MIND'] as const,
  /** P07 after checkout (+1.6 s). */
  review: { question: 'Leave a review for a product you haven’t received?', actions: ['5 STARS', 'NO'] as const },
  checkoutElf: 'You bought nothing and paid nothing. The economy is thriving.',
  cartUnchanged: 'CART UNCHANGED STOP A WISE AND FESTIVE DECISION STOP',
  hopElf: 'It hopped. I told you the stock has legs.',
  jamElf: 'The drawer sticks. Kick it. Gently.',
} as const;

/** The sold-out banner over the sign. The N03 blind interstitial lives in src/overlays (overlays-visuals). */
export type SoldOutState = 'pasted' | 'peeling' | 'off';
