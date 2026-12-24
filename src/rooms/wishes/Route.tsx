import { useMemo, useState } from 'react';
import { chaos, useChaos, useSignal } from '../../core/engine';
import { load, save } from '../../core/storage';
import type { WishStatus } from '../../data/copy/wishes';
import { WISHES_COPY } from '../../data/copy/wishes';
import { WishesView } from './WishesView';
import { createInlineLoader } from './engineServices';
import type { StoredWish, WishesServices } from './services';

const KEY = 'wishes';

function readWishes(): StoredWish[] {
  const raw = load<unknown>(KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((w): w is StoredWish => !!w && typeof w.id === 'string' && typeof w.text === 'string')
    .slice(0, 30)
    .map((w) => ({ id: w.id, text: String(w.text).slice(0, 220), from: String(w.from ?? '').slice(0, 24), at: Number(w.at) || 0, status: w.status }));
}

function createServices(): WishesServices {
  const loader = createInlineLoader();
  return {
    elf: (line, mood) => void chaos.elfSay(line, { mood }),
    /* WS2 (feelings warning) and WS7 (Santa flies while typing) are engine-driven from focus and typing. */
    warn: () => undefined,
    rage: (n, reason) => chaos.addRage(n, reason),
    mark: () => undefined,
    sound: (cue) => chaos.sfx(cue),
    async nightmare() {
      const out = await chaos.runSequence('S2');
      return out === 'cancelled' ? 'unavailable' : 'proceed';
    },
    confirmForm: (spec) => chaos.confirmUnnecessary({ question: spec.question, yes: spec.yes, no: spec.no }),
    runLoader: (plan, onUpdate) => loader.run(plan, onUpdate),
    cancelLoader: () => loader.cancel(),
    tape: (text) => chaos.tape(text),
    /* The P07 letter is raised by flowSuccess('wish') in unlock(), 1.6 s after the delivery. */
    justFinished: () => undefined,
    unlock: () => chaos.flowSuccess('wish', { body: WISHES_COPY.afterLetter.body, actions: [...WISHES_COPY.afterLetter.actions] }),
    saveWish(w: { text: string; from: string; status: WishStatus }) {
      const rec: StoredWish = { id: `wish-${Date.now()}`, at: Date.now(), ...w };
      save(KEY, [rec, ...readWishes()].slice(0, 30));
      return rec;
    },
    async copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    },
    typing: () => undefined,
  };
}

export default function WishesRoute() {
  const services = useMemo(createServices, []);
  const [wishes] = useState(readWishes);
  const nickname = useChaos((s) => s.nickname);
  const fall = useSignal('wishes:envelope-fall');
  const lie = useSignal('wishes:counter-lie');
  return (
    <WishesView
      services={services}
      wishes={wishes}
      defaultSignature={nickname}
      fallenEnvelopeId={fall ? 'seed-popups' : null}
      inkCounterLie={!!lie}
    />
  );
}
