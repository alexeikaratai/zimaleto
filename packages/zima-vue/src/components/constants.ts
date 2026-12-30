import type { CSSProperties } from "vue";
import type { FlagProp, SnowfallPropDeclarations } from "./types";

/**
 * Stretches the canvas over its box and lets clicks through. A canvas is a replaced element, so inset alone wouldn't.
 */
export const FILL_LAYOUT: CSSProperties = {
    inset: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none",
};

/** Keeps a fullscreen snowfall above the page's own layers. */
export const FULLSCREEN_Z_INDEX = 9999;

const FLAG: FlagProp = { type: Boolean, default: undefined };

/** Every prop of `<Snowfall>`. The type fails the build when the core gains an option that isn't listed here. */
export const SNOWFALL_PROPS: SnowfallPropDeclarations = {
    count: null,
    density: null,
    size: null,
    speed: null,
    wind: null,
    gust: null,
    sway: null,
    rotation: null,
    opacity: null,
    color: null,
    shapes: null,
    ground: null,
    pointer: null,
    parallax: FLAG,
    fps: null,
    maxDpr: null,
    reducedMotion: null,
    pauseWhenHidden: FLAG,
    seed: null,
    paused: FLAG,
    fullscreen: FLAG,
};
