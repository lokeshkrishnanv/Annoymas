import { Engine } from './engine';

/*
 * The singleton (kept from v1). In dev an HMR re-run stops the previous instance first, so there is never
 * more than one set of listeners; window.__chaos2 exposes it for the lab and the tests (dev builds only).
 */
type DevWindow = Window & { __chaos2?: Engine };

const w: DevWindow | undefined = typeof window !== 'undefined' ? (window as DevWindow) : undefined;
if (import.meta.env.DEV && w?.__chaos2) w.__chaos2.stop();

export const chaos: Engine = new Engine();

if (import.meta.env.DEV && w) w.__chaos2 = chaos;
