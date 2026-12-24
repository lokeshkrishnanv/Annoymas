import { useMemo } from 'react';
import { chaos, useChaos, useSignal } from '../../core/engine';
import { save } from '../../core/storage';
import { OFFICE_COPY } from '../../data/copy/office';
import { TELEGRAM } from '../../data/copy/popups';
import { createInlineLoader } from '../wishes/engineServices';
import { OfficeView } from './OfficeView';
import type { OfficeServices } from './services';

function createServices(): OfficeServices {
  const loader = createInlineLoader();
  return {
    elf: (line, mood) => void chaos.elfSay(line, { mood }),
    rage: (n, reason) => chaos.addRage(n, reason),
    /* OF2 (picky field) is the view's own rule; the engine accounts the room through the entry script and MI ledger. */
    mark: () => undefined,
    sound: (cue) => chaos.sfx(cue),
    telegram: () => {
      void chaos.popup({
        kind: 'telegram',
        header: TELEGRAM.header,
        received: TELEGRAM.received,
        strips: TELEGRAM.officeIntercom.map((text, i) => ({ text, time: `${9 + i}:0${i + 2} PM` })),
      });
      chaos.sfx('telegraph');
    },
    runLoader: (plan, onUpdate) => loader.run(plan, onUpdate),
    cancelLoader: () => loader.cancel(),
    /* The P07 letter and the certified-nice achievement come from flowSuccess('verdict'), 1.6 s later. */
    justFinished: () => undefined,
    unlock: () => chaos.flowSuccess('verdict', { body: OFFICE_COPY.afterLetter.body, actions: [...OFFICE_COPY.afterLetter.actions] }),
    /* Stored under merrychaos:certificate so Burn the Records erases it (CRITIC 16). */
    saveCertificate: (rec) => save('certificate', rec),
  };
}

export default function OfficeRoute() {
  const services = useMemo(createServices, []);
  const nickname = useChaos((s) => s.nickname);
  const plate = useSignal('office:door-plate');
  const lamp = useSignal('office:lamp-flicker');
  return <OfficeView services={services} defaultName={nickname} plateFixed={!!plate} lampFlicker={!!lamp} />;
}
