import { useCallback, useSyncExternalStore } from 'react';
import { chaos } from '../core/engine';
import { PAGE_LABELS } from '../data/chapters';
import { useChaos } from '../core/engine';
import type { InterstitialView } from '../core/engine/types';
import { Interstitial } from './Interstitials';
import { announceStore, useOverlayServices } from './services';
import type { DestinationRef, InterstitialId, PageKey } from './types';

function idOf(v: InterstitialView): InterstitialId {
  if (v.id === 'N11') return v.variant === 'stolen' ? 'N11a' : v.variant === 'detour' ? 'N11b' : 'N11c';
  return v.id;
}

const ref = (page: string, label: string): DestinationRef => ({ page: page as PageKey, label });

/** The engine's navigation interstitials (N02 to N11). Always ends on the real destination via the engine. */
export function InterstitialLayer() {
  const v = useChaos((s) => s.interstitial);
  const nickname = useChaos((s) => s.nickname);
  const services = useOverlayServices();
  const live = useSyncExternalStore(announceStore.subscribe, announceStore.get, announceStore.get);
  const n = v?.n;
  const id = v ? v.id : null;
  const proceed = useCallback(() => chaos.interstitialAct(id === 'N07' ? 'abort' : 'proceed'), [id]);
  const cancel = useCallback(() => chaos.interstitialAct(id === 'N10' ? 'onward' : 'not-yet'), [id]);
  if (!v) return null;
  return (
    <>
      <Interstitial
        key={n}
        id={idOf(v)}
        destination={ref(v.to, v.toLabel || PAGE_LABELS[v.to])}
        from={ref(v.from, v.fromLabel || PAGE_LABELS[v.from])}
        nickname={nickname}
        onProceed={proceed}
        onCancel={cancel}
        services={services}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>
    </>
  );
}
