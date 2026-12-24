import type { ComponentType } from 'react';
import { Broadside } from '../Broadside';
import { Exe } from '../Exe';
import { FormNP } from '../FormNP';
import { FormStack } from '../FormStack';
import { Intermission } from '../Intermission';
import { Medal } from '../Medal';
import { Memo } from '../Memo';
import { Scribble } from '../Scribble';
import { Tag } from '../Tag';
import { Tape } from '../Tape';
import { Permission } from './Permission';

/** Kind to component, for the popup layer (wiring wave). Props differ per kind: see popups-a REPORT.md. */
export const POPUP_A_KINDS = {
  memo: Memo,
  tape: Tape,
  tag: Tag,
  broadside: Broadside,
  exe: Exe,
  form: FormNP,
  'form-stack': FormStack,
  medal: Medal,
  intermission: Intermission,
  scribble: Scribble,
  permission: Permission,
} as const satisfies Record<string, ComponentType<never>>;

export type PopupAKind = keyof typeof POPUP_A_KINDS;
