import { Confetti } from './Confetti';
import { PaperSnow } from './PaperSnow';
import { VisualTrolls } from './VisualTrolls';

/**
 * Paper snow, confetti, visual trolls and the present follower. Mounted once by the shell.
 * The V13 tab title needs nothing here: the engine writes document.title itself.
 */
export function EffectsLayer() {
  return (
    <>
      <PaperSnow />
      <Confetti />
      <VisualTrolls />
    </>
  );
}
