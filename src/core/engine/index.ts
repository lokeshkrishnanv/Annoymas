/*
 * The Annoyance Engine v2: the one public entry. UI code imports from here only.
 * See S/v2-build/ENGINE_API.md for the contract (which state to read, which methods to call).
 */
export { chaos } from './instance';
export type { Engine, StartOptions, DevLogEntry } from './engine';
export * from './hooks';
export type * from './types';
export { HARD, SHOWCASE_KEY, CLAIM_KEY, B08_KEYS, SIGNATURE } from './config';
export { IDLE_BUTTON } from './initial';
export { buttonClass } from './buttons';
export type { NavTrollId } from './nav';
