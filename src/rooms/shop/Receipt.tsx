import { Paper, StampButton } from '../../ui';
import { PRODUCTS, formatINR, type Product } from '../../data/copy/products';
import { CHECKOUT_AGENCY, CHECKOUT_FORMS, CHECKOUT_OFFICE_USE, RECEIPT_COPY, SHOP_LABELS } from '../../data/copy/shop';
import { cartCount, cartSubtotal, type Cart } from './services';

/*
 * What the till drawer holds (spec 8.4): the receipt roll listing the cart (Special Elite, dotted leaders,
 * QTY ITEM and rupee-sign columns, an Ultra total), the three Form S-1 copies of the checkout, and the final receipt.
 */

function Rupees({ n, paise }: { n: number; paise?: boolean }) {
  const { symbol, amount } = formatINR(n, { paise });
  return (
    <>
      <span className="cur">{symbol}</span>
      {amount}
    </>
  );
}

export function CartReceipt({ cart, onRemove, busy = false }: { cart: Cart; onRemove: (p: Product) => void; busy?: boolean }) {
  const lines = PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0);
  const subtotal = cartSubtotal(cart);
  const items = cartCount(cart);
  return (
    <Paper as="div" stock="snow" edge="torn-bottom" seed="shop-receipt" shadow="paper" className="emp-receipt">
      <p className="emp-receipt__head">
        {RECEIPT_COPY.header}
        <br />
        {RECEIPT_COPY.header2}
      </p>
      <p className="emp-receipt__sub">{RECEIPT_COPY.sub}</p>
      <div className="emp-receipt__rule" aria-hidden="true" />
      {lines.length === 0 ? (
        <div className="emp-receipt__empty">
          <p>{RECEIPT_COPY.empty}</p>
          <p className="emp-receipt__note">{RECEIPT_COPY.emptyNote}</p>
        </div>
      ) : (
        <table className="emp-receipt__table">
          <caption className="sr-only">Wrapped items</caption>
          <thead>
            <tr>
              <th scope="col" className="emp-receipt__qty">
                {RECEIPT_COPY.cols.qty}
              </th>
              <th scope="col" className="emp-receipt__item">
                {RECEIPT_COPY.cols.item}
              </th>
              <th scope="col" className="emp-receipt__amt">
                <span className="cur">₹</span>
                <span className="sr-only">amount</span>
              </th>
              <th scope="col" className="emp-receipt__x">
                <span className="sr-only">remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((p) => {
              const q = cart[p.id] ?? 0;
              return (
                <tr key={p.id}>
                  <td className="emp-receipt__qty tabular">{q}</td>
                  <td className="emp-receipt__item">
                    <span className="emp-receipt__name">{p.title}</span>
                    <span className="emp-receipt__dots" aria-hidden="true" />
                  </td>
                  <td className="emp-receipt__amt tabular">{formatINR(p.price * q).amount}</td>
                  <td className="emp-receipt__x">
                    <button
                      type="button"
                      className="emp-receipt__remove"
                      onClick={() => onRemove(p)}
                      disabled={busy}
                      aria-label={SHOP_LABELS.remove(p.title)}
                      data-chaos-safe=""
                    >
                      [x]
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <div className="emp-receipt__rule" aria-hidden="true" />
      <dl className="emp-receipt__sums">
        <div>
          <dt>{RECEIPT_COPY.subtotal}</dt>
          <dd className="tabular">
            <Rupees n={subtotal} />
          </dd>
        </div>
        <div>
          <dt>{RECEIPT_COPY.fee}</dt>
          <dd className="tabular">
            <Rupees n={items > 0 ? RECEIPT_COPY.feeAmount : 0} />
          </dd>
        </div>
        <div className="emp-receipt__total">
          <dt>{RECEIPT_COPY.total}</dt>
          <dd className="tabular">
            <Rupees n={items > 0 ? subtotal + RECEIPT_COPY.feeAmount : 0} />
          </dd>
        </div>
      </dl>
      <p className="emp-receipt__honest">{RECEIPT_COPY.honest}</p>
    </Paper>
  );
}

const COPY_STOCK = ['snow', 'buff', 'blush'] as const;

export function CheckoutForm({ step, onYes, onNo, headingId }: { step: 0 | 1 | 2; onYes: () => void; onNo: () => void; headingId?: string }) {
  const f = CHECKOUT_FORMS[step];
  return (
    <Paper as="section" stock={COPY_STOCK[step]} shadow="paper" rotate={step === 1 ? 0.6 : step === 2 ? -0.5 : -0.3} className="emp-form" aria-labelledby={headingId}>
      <header className="emp-form__head">
        <span className="emp-form__number">{f.number}</span>
        <span className="emp-form__agency">
          {CHECKOUT_AGENCY}
          <br />
          {f.copy}
        </span>
      </header>
      <div className="emp-form__rule" aria-hidden="true" />
      <h3 className="emp-form__q" id={headingId}>
        {f.question}
      </h3>
      <div className="emp-form__actions">
        <StampButton variant="solid" tone="red" onClick={onYes}>
          {f.yes}
        </StampButton>
        <StampButton variant="outline" tone="cocoa" onClick={onNo}>
          {f.no}
        </StampButton>
      </div>
      <div className="emp-form__office" aria-hidden="true">
        {CHECKOUT_OFFICE_USE}
      </div>
    </Paper>
  );
}

export function FinalReceipt({ items, onAgain }: { items: number; onAgain: () => void }) {
  const F = RECEIPT_COPY.final;
  return (
    <Paper as="div" stock="snow" edge="torn-bottom" seed="shop-final" shadow="paper" className="emp-receipt emp-receipt--final">
      <p className="emp-receipt__head">
        {RECEIPT_COPY.header}
        <br />
        {RECEIPT_COPY.header2}
      </p>
      <p className="emp-receipt__sub">{RECEIPT_COPY.sub}</p>
      <div className="emp-receipt__rule" aria-hidden="true" />
      <p className="emp-receipt__paid">{F.title}</p>
      <p className="emp-receipt__line">
        {items} {items === 1 ? 'ITEM' : 'ITEMS'} · {RECEIPT_COPY.discount} {RECEIPT_COPY.discountAmount}
      </p>
      <dl className="emp-receipt__sums">
        <div className="emp-receipt__total">
          <dt>{F.total}</dt>
          <dd className="tabular">
            <Rupees n={0} paise />
          </dd>
        </div>
      </dl>
      <p className="emp-receipt__line">{F.saved}</p>
      <p className="emp-receipt__line">{F.refunds}</p>
      <p className="emp-receipt__line">{F.delivery}</p>
      <div className="emp-receipt__rule" aria-hidden="true" />
      <p className="emp-receipt__note">{F.thanks}</p>
      <span className="emp-receipt__stamp" aria-hidden="true">
        PAID
      </span>
      <StampButton variant="outline" tone="cocoa" className="emp-receipt__again" onClick={onAgain}>
        {F.again}
      </StampButton>
    </Paper>
  );
}
