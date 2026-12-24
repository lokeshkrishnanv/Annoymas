import { useCallback } from 'react';
import { chaos } from '../core/engine';
import { useChaos } from '../core/engine';
import { Proclamation } from './Proclamation';
import { useOverlayServices } from './services';

/** The Rage Proclamation. The engine decides when (never during a game: it queues). X and Escape keep the title. */
export function ProclamationLayer() {
  const p = useChaos((s) => s.proclamation);
  const services = useOverlayServices();
  const accept = useCallback(() => chaos.closeProclamation('pardon'), []);
  const keep = useCallback(() => chaos.closeProclamation('keep'), []);
  if (!p.open) return null;
  return <Proclamation key={p.n} nickname={p.nickname} onAccept={accept} onKeep={keep} onClose={keep} services={services} />;
}
