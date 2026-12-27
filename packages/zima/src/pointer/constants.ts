/** How far the cursor reaches by default, in CSS px. */
export const DEFAULT_RADIUS = 60;
/** The share of the reach within which settled snow is knocked loose. */
export const DIG_SHARE = 0.4;
/** How long a push lasts: the speed a flake picked up falls to about a third in this many seconds. */
export const FADE_SECONDS = 0.4;
/** How hard a flake is pushed away from the cursor's path, per px/s of the cursor's speed. */
export const PUSH = 0.6;
/** The share of the cursor's own velocity that pushed flakes and loose snow pick up. */
export const CARRY = 0.3;
/**
 * The fastest the cursor is taken to move, in CSS px per second. A faster jump, such as leaving the page and coming
 * back elsewhere, isn't a sweep.
 */
export const MAX_SWEEP_SPEED = 8000;
/** How hard loose snow is thrown up, in CSS px per second; each part gets between half and all of it. */
export const KICK = 180;
/** How far loose snow scatters sideways, in CSS px per second either way. */
export const SPREAD = 60;
/** The most loose snow in the air at once, in flakes. Snow knocked loose beyond it is lost. */
export const MAX_SPRAY = 160;
/** Below this speed, in CSS px per second summed over both axes, a flake no longer counts as pushed. */
export const MIN_SPEED = 4;
