import type { ControlRenderer } from '../rooms/kit';
import { TrollButton } from './TrollButton';

/** Installed by the shell with ControlRendererContext.Provider: every <Control/> becomes engine-driven. */
export const trollControlRenderer: ControlRenderer = (spec) => <TrollButton key={spec.trollKey} spec={spec} />;
