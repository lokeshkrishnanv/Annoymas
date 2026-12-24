import { motion } from 'framer-motion';
import { useMemo, type CSSProperties, type Ref } from 'react';
import { Control } from '../kit';
import { seededRotation } from '../../art/geometry';
import { ProductDrawing, PRODUCT_ART_BOX } from '../../art/scenes/emporium/ProductArt';
import { PriceTag } from '../../art/scenes/emporium/PriceTag';
import { useReducedMotionPref } from '../../core/motion';
import type { Product } from '../../data/copy/products';
import { SHOP_LABELS } from '../../data/copy/shop';

/*
 * One product on a shelf: the drawing standing on the plank with its contact shadow, the kraft price tag on
 * twine, the brass label strip on the shelf edge, the museum-label description (on hover and focus on desktop,
 * always visible on phones) and the WRAP IT stamp (Control shop:wrap:<id>). The Spirit gets NOTIFY ME instead.
 */

export interface ProductUnitProps {
  product: Product;
  qty: number;
  layout: 'shelf' | 'row';
  tagsFlipped: boolean;
  /** Current hop offset in px (the item jumped to another shelf), or null at home. */
  hop: { dx: number; dy: number } | null;
  onWrap: () => void;
  onNotify: () => void;
  bodyRef?: Ref<HTMLDivElement>;
}

const ROW_STAGE = 150;
const ROW_W = 140;

export function ProductUnit({ product: p, qty, layout, tagsFlipped, hop, onWrap, onNotify, bodyRef }: ProductUnitProps) {
  const reduced = useReducedMotionPref();
  const box = PRODUCT_ART_BOX[p.art];
  const scale = layout === 'row' ? Math.min(ROW_STAGE / box.h, ROW_W / box.w) : 1;
  const tilt = useMemo(() => seededRotation(`tag:${p.id}`, 5), [p.id]);
  const descId = `emp-desc-${p.id}`;
  const artStyle: CSSProperties = { width: Math.round(box.w * scale), height: Math.round(box.h * scale) };
  const tagStyle: CSSProperties = { left: `${(box.tie.x / box.w) * 100}%`, top: `${(box.tie.y / box.h) * 100}%` };
  const unitStyle = layout === 'shelf' ? ({ left: `${p.x * 100}%` } as CSSProperties) : undefined;
  const dx = hop?.dx ?? 0;
  const dy = hop?.dy ?? 0;
  const lift = Math.min(0, dy) - 90;

  return (
    <div className="emp-item" data-layout={layout} data-product={p.id} data-hopped={hop ? 'true' : 'false'} style={unitStyle}>
      {hop ? (
        <span className="emp-item__ghost" aria-hidden="true">
          <span className="hand">{SHOP_LABELS.hopGhost}</span>
        </span>
      ) : null}
      <motion.div
        ref={bodyRef}
        className="emp-item__body"
        initial={false}
        animate={hop ? { x: [0, dx * 0.5, dx], y: [0, lift, dy] } : { x: 0, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.6, times: [0, 0.45, 1], ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="emp-item__stage" data-chaos-coverable="">
          <div className="emp-item__art" style={artStyle}>
            <ProductDrawing art={p.art} className="emp-item__svg" />
            {p.outOfStock ? (
              <span className="emp-item__sticker" aria-hidden="true">
                <b>SOLD OUT.</b>
                <span>IT WAS NEVER IN STOCK.</span>
              </span>
            ) : null}
            <PriceTag
              className="emp-item__tag"
              style={tagStyle}
              price={p.price}
              note={p.tagNote}
              material={p.tagMaterial}
              flip={p.flip}
              flipped={tagsFlipped}
              tilt={tilt}
            />
          </div>
          <p className="emp-item__desc" id={descId}>
            <span className="emp-item__pin" aria-hidden="true" />
            {p.description}
          </p>
        </div>
        <div className="emp-item__strip">
          <h2 className="emp-item__title">{p.title}</h2>
        </div>
        <div className="emp-item__act">
          {p.outOfStock ? (
            <Control
              trollKey={`shop:notify:${p.id}`}
              kind="secondary"
              variant="stamp"
              look={{ variant: 'outline', tone: 'cocoa' }}
              label={SHOP_LABELS.notifyAria}
              action={onNotify}
              attrs={{ 'aria-describedby': descId }}
            >
              {SHOP_LABELS.notify}
            </Control>
          ) : (
            <Control
              trollKey={`shop:wrap:${p.id}`}
              kind="secondary"
              variant="stamp"
              look={{ variant: 'outline', tone: 'red' }}
              label={SHOP_LABELS.wrapAria(p.title)}
              action={onWrap}
              attrs={{ 'aria-describedby': descId }}
            >
              {SHOP_LABELS.wrap}
            </Control>
          )}
          {qty > 0 ? (
            <span className="emp-item__qty hand" aria-live="polite">
              {qty} {SHOP_LABELS.wrapped}
            </span>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
