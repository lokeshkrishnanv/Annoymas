import type { ComponentType } from 'react';
import { AdventCard } from './AdventCard';
import { Bauble } from './Bauble';
import { CallingCard } from './CallingCard';
import { Complaint } from './Complaint';
import { CookieTin } from './CookieTin';
import { CoverSign } from './CoverSign';
import { Letter } from './Letter';
import { LoveLetter } from './LoveLetter';
import { PressJam } from './PressJam';
import { Telegram } from './Telegram';
import { WantedPoster } from './WantedPoster';
import type { PopupBKind } from './b/types';

/** Registry for the wiring wave: popup kind to its pure component. Props differ per kind (see each component's Props). */
export const POPUP_B_KINDS: Record<PopupBKind, ComponentType<any>> = {
  press: PressJam,
  complaint: Complaint,
  letter: Letter,
  love: LoveLetter,
  telegram: Telegram,
  cover: CoverSign,
  tin: CookieTin,
  'calling-card': CallingCard,
  bauble: Bauble,
  advent: AdventCard,
  wanted: WantedPoster,
};
