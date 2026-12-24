import { useEffect, useMemo, useRef, useState } from 'react';
import { chaos, useSignal } from '../../core/engine';
import type { AdventBody, PopupBody, PopupResult, ProgressView } from '../../core/engine';
import { random, shuffle } from '../../core/random';
import type { SoundName } from '../../core/SoundManager';
import { load, save } from '../../core/storage';
import { LETTERHEAD } from '../../data/copy/popups';
import { ADVENT_ENGINE_COPY, doorDef, type DoorNumber } from '../../data/copy/advent';
import { AdventView } from './AdventView';
import { sanitiseOpened, type AdventServices, type AdventSound } from './services';

/*
 * Chapter VI wiring (spec 8.6). Stuck doors, the padlock door and the moving numbers are room-drawn trolls
 * (props on AdventView); the entry script (line, V02 peek at door 7, plaque lie) is engine-run. Door contents are
 * delivered through the engine: neutral doors as requested 'advent' dialogs, doors 2, 4, 6 and 8 as interruptions.
 */

const SOUND: Record<AdventSound, SoundName> = { creak: 'creak', thunk: 'thunk', rattle: 'clack', ding: 'ding', tick: 'tick', rustle: 'rustle' };

const OK = (label: string, value = 'ok') => ({ label, value, tone: 'primary' as const });

function card(door: DoorNumber, body: string, actions: { label: string; value: string; tone?: 'primary' | 'secondary' }[], title?: string): AdventBody {
  return { kind: 'advent', door, title: title ?? doorDef(door).title, body, art: null, actions };
}

/** An interruption: obeys every limit, but the visitor opened the door on purpose, so fall back to a requested card. */
async function interrupt(body: PopupBody): Promise<PopupResult> {
  const t0 = chaos.now();
  const r = await chaos.popup(body);
  if (r.by === 'system' && chaos.now() - t0 < 80) return chaos.open(body);
  return r;
}

const wait = (ms: number) => new Promise<void>((res) => window.setTimeout(res, ms));

async function openDoorContent(n: DoorNumber, info: { openedCount: number; first: boolean }): Promise<void> {
  const d = doorDef(n);
  const c = d.content;
  switch (c.kind) {
    case 'joke': {
      const [q, a] = c.jokes[(info.openedCount + n) % c.jokes.length];
      const r = await chaos.open(card(n, q, [OK('GO ON', 'go')]));
      if (r.value === 'go') await chaos.open(card(n, a, [OK('GROAN')]));
      return;
    }
    case 'memo':
      await interrupt({ kind: 'memo', header: 'Door 2', title: c.title, body: c.body, actions: [OK(c.action)], pair: null });
      return;
    case 'dance':
      chaos.elfSay('Rehearsal. Do not film.', { mood: 'dance' });
      await chaos.open(card(n, c.caption, [OK('BRAVO')]));
      return;
    case 'exe': {
      const r = await interrupt({
        kind: 'exe',
        bar: c.title,
        headline: c.code,
        body: c.body,
        lines: [],
        actions: [OK(c.actions[0], 'retry'), { label: c.actions[1], value: 'blame', tone: 'secondary' }],
        exeStage: null,
        progressId: null,
        wanted: null,
      });
      if (r.value === 'retry' || r.value === 'blame') await chaos.open(card(n, c.result, [OK('HOW ODD')]));
      return;
    }
    case 'tree-dance':
      chaos.pokeTree();
      await chaos.open(card(n, c.caption, [OK('ENCORE')]));
      return;
    case 'nightmare': {
      if ((chaos.session.eventCounts.S2 ?? 0) === 0) {
        await chaos.runSequence('S2');
      } else {
        for (const q of c.forms) await chaos.confirmUnnecessary({ question: q, yes: 'YES', no: 'NO' });
      }
      await chaos.open(card(n, c.reveal, [OK('RESPECT IT')]));
      return;
    }
    case 'present': {
      const r = await chaos.open(card(n, c.caption, [OK('OPEN IT', 'open')]));
      if (r.value === 'open') {
        chaos.sfx('rustle');
        await chaos.open(card(n, c.inside, [OK('LOVELY')]));
      }
      return;
    }
    case 'medal':
      await interrupt({ kind: 'medal', header: 'Achievement', title: c.title, body: c.body, medal: 'door-ajar', fake: true, achievementId: null });
      return;
    case 'reaction': {
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const ready = await chaos.open(card(n, c.prompt, [OK('READY', 'ready')]));
        if (ready.value !== 'ready') return;
        chaos.sfx('tick');
        await wait(1400 + random() * 2200);
        const t0 = performance.now();
        const lit = await chaos.open(card(n, 'The candle is lit. NOW.', [OK('PRESS', 'press')], 'The candle is lit'));
        const ms = performance.now() - t0;
        if (lit.value !== 'press') return;
        if (ms <= c.thresholdMs) {
          chaos.completeChallenge('advent:reaction');
          chaos.sfx('ding');
          await chaos.open(card(n, c.fast, [OK('MODEST NOD')]));
          return;
        }
        const again = await chaos.open(card(n, c.slow, [OK('TRY AGAIN', 'again'), { label: 'LEAVE IT', value: 'leave', tone: 'secondary' }]));
        if (again.value !== 'again') return;
      }
      return;
    }
    case 'letter':
      await chaos.open({ kind: 'letter', letterhead: LETTERHEAD, title: null, body: [c.greeting, ...c.body].join('\n\n'), signature: c.signature, actions: [OK('NOTED')] });
      return;
    case 'keyring':
      await chaos.open(card(n, `${c.reward} ${c.rewardNote}`, [OK('WORTH IT')]));
      return;
    case 'greeting': {
      const r = await chaos.open(card(n, c.body, [OK(c.action, 'finale')]));
      if (r.value === 'finale') chaos.navigate('finale', 'safe');
      return;
    }
  }
}

export default function AdventRoute() {
  const plaqueLying = useSignal('advent:plaque') !== null;
  const [numberSwap, setNumberSwap] = useState<{ a: DoorNumber; b: DoorNumber } | null>(null);
  const [{ stuckDoors, padlockDoor }] = useState(() => {
    const order = shuffle<DoorNumber>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    return { padlockDoor: order[0], stuckDoors: order.slice(1, 4) as readonly DoorNumber[] };
  });
  const loaderRun = useRef<string | null>(null);
  const swapped = useRef(false);
  const stuckSaid = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const services = useMemo<AdventServices>(
    () => ({
      loadOpened: () => sanitiseOpened(load<unknown[]>('advent', [])),
      saveOpened: (opened) => save('advent', opened),
      doorOpened: (n, info) => {
        if (info.first && info.openedCount === 6 && !swapped.current) {
          swapped.current = true;
          const rest = shuffle<DoorNumber>(([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as DoorNumber[]).filter((x) => x !== n));
          setNumberSwap({ a: rest[0], b: rest[1] });
          chaos.tape(ADVENT_ENGINE_COPY.movedTape);
        }
        if (info.first && info.openedCount === 12) {
          chaos.elfSay(ADVENT_ENGINE_COPY.allOpenedElf, { mood: 'celebrate' });
          chaos.flowSuccess('advent12');
        }
        void openDoorContent(n, info);
      },
      doorResisted: (_n, _kind, click) => {
        if (click === 1 && !stuckSaid.current) {
          stuckSaid.current = true;
          chaos.elfSay(ADVENT_ENGINE_COPY.stuckElf, { mood: 'smug' });
        }
      },
      runLoader: (plan, onUpdate) =>
        chaos.progress(
          { id: 'L06', surface: 'inline', title: plan.title, climbLines: plan.climbLines, hangLines: plan.hangLines, result: plan.result, backslide: plan.backslide },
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
      sound: (cue) => chaos.sfx(SOUND[cue]),
    }),
    [],
  );

  return <AdventView services={services} stuckDoors={stuckDoors} padlockDoor={padlockDoor} numberSwap={numberSwap} plaqueLying={plaqueLying} />;
}
