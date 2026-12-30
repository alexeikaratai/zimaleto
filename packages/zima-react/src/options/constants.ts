import type { NamedValues, SnowfallOptions } from "./types";

/**
 * Props with these names configure the snowfall; every other prop goes to the canvas.
 * `satisfies` fails the build when the core gains an option that isn't listed here.
 */
export const OPTION_NAMES: NamedValues = {
    count: true,
    density: true,
    size: true,
    speed: true,
    wind: true,
    gust: true,
    sway: true,
    rotation: true,
    opacity: true,
    color: true,
    shapes: true,
    ground: true,
    pointer: true,
    parallax: true,
    fps: true,
    maxDpr: true,
    reducedMotion: true,
    pauseWhenHidden: true,
    seed: true,
    paused: true,
} satisfies Record<keyof SnowfallOptions, true>;
