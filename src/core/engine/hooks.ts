import { useEffect, useSyncExternalStore } from 'react';
import { chaos } from './instance';
import { IDLE_BUTTON } from './initial';
import type { StartOptions } from './engine';
import type {
  ButtonMount,
  ButtonView,
  ChaosState,
  ElfView,
  GameId,
  InterstitialView,
  MILedgerView,
  NavCosmetics,
  NavView,
  Popup,
  ProclamationView,
  ProgressView,
  QueuedView,
  RagePill,
  RoomSignal,
  Settings,
  ShakeView,
  Stats,
  UIOpenState,
  VisualView,
} from './types';

/*
 * React bindings (useSyncExternalStore, kept from v1). Selectors must return stable values: a slice of the
 * state or a primitive, never a new object or array built inside the selector.
 */

export function useChaos<T>(selector: (s: ChaosState) => T): T {
  const get = () => selector(chaos.getState());
  return useSyncExternalStore(chaos.subscribe, get, get);
}

/** Start the engine once (App root). StrictMode-safe: start() is idempotent and the cleanup stops it. */
export function useChaosEngine(opts?: StartOptions): void {
  useEffect(() => chaos.start(opts), []); // eslint-disable-line react-hooks/exhaustive-deps
}

export const useRage = (): number => useChaos((s) => s.rage);
export const useRageLevel = (): number => useChaos((s) => s.rageLevel);
export const useRagePills = (): RagePill[] => useChaos((s) => s.ragePills);
export const useCooling = (): boolean => useChaos((s) => s.cooling);
export const usePopups = (): Popup[] => useChaos((s) => s.popups);
export const useQueue = (): QueuedView[] => useChaos((s) => s.queue);
export const useScrim = (): boolean => useChaos((s) => s.scrim);
export const useElf = (): ElfView => useChaos((s) => s.elf);
export const useInterstitial = (): InterstitialView | null => useChaos((s) => s.interstitial);
export const useProclamation = (): ProclamationView => useChaos((s) => s.proclamation);
export const useNavLedger = (): NavView => useChaos((s) => s.nav);
export const useCosmetics = (): NavCosmetics => useChaos((s) => s.cosmetics);
export const useVisuals = (): VisualView[] => useChaos((s) => s.visuals);
export const useShake = (): ShakeView | null => useChaos((s) => s.shake);
export const useSettings = (): Settings => useChaos((s) => s.settings);
export const useReducedMotion = (): boolean => useChaos((s) => s.reducedMotion);
export const useSheets = (): UIOpenState => useChaos((s) => s.ui);
export const useStats = (): Stats => useChaos((s) => s.stats);
export const useMILedger = (): MILedgerView => useChaos((s) => s.mi);
export const usePage = () => useChaos((s) => s.page);
export const useGameActive = (): GameId | null => useChaos((s) => s.game.active);
export const useProof = (): ChaosState['proof'] => useChaos((s) => s.proof);

/** Progress by run id (null when finished or unknown). */
export const useProgress = (id: string | null | undefined): ProgressView | null => useChaos((s) => (id ? (s.progress[id] ?? null) : null));

/** The running page or overlay loader (the Press Room), or null. */
export const useFullscreenProgress = (): ProgressView | null => useChaos((s) => (s.fullscreen ? (s.progress[s.fullscreen] ?? null) : null));

/** A room signal (chaos.signal / entry scripts) while it is live, else null. */
export const useSignal = (name: string): RoomSignal | null => useChaos((s) => s.signals[name] ?? null);

/** The ButtonView for a trollKey (a shared idle view when nothing is happening). */
export const useButtonView = (key: string): ButtonView => useChaos((s) => s.buttons[key] ?? IDLE_BUTTON);

/** Register a trollable control while mounted (TrollButton calls this). */
export function useButtonMount(info: ButtonMount): void {
  const { key, kind, essential, section, cls } = info;
  useEffect(() => chaos.mountButton({ key, kind, essential, section, cls }), [key, kind, essential, section, cls]);
}
