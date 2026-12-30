import { type ZodMiniNumber, type ZodMiniType, z } from "zod/mini";
import { INITIAL_OPTIONS, OPTION_BOUNDS, type OptionBounds, type TargetMode } from "../options";
import type { OptionSchemas, SharedState } from "./types";

/** The state without a link: the snow inside an element, with the core's defaults. */
export const DEFAULT_STATE: SharedState = { mode: "container", options: INITIAL_OPTIONS };

/** The link's key for the target; the options use their own names. */
export const MODE_KEY = "mode";

const TARGET_MODES = ["container", "canvas", "page"] as const satisfies readonly TargetMode[];

export const MODE_SCHEMA: ZodMiniType<TargetMode> = z.enum(TARGET_MODES);

function bounded({ min, max }: OptionBounds): ZodMiniNumber {
    return z.number().check(z.gte(min), z.lte(max));
}

function boundedRange(bounds: OptionBounds): ZodMiniType<[number, number]> {
    return z.tuple([bounded(bounds), bounded(bounds)]).check(z.refine(([low, high]) => low <= high));
}

const WEIGHT = bounded(OPTION_BOUNDS.shapeWeight);

/**
 * The schemas keep a link's values within what the panel can set, so a link can't ask for more snow than the page can
 * draw, or a pixel ratio that runs out of memory.
 */
export const OPTION_SCHEMAS: OptionSchemas = {
    shapeWeights: z.object({
        dot: WEIGHT,
        star: WEIGHT,
        crystal: WEIGHT,
        dendrite: WEIGHT,
        bokeh: WEIGHT,
        crystals: WEIGHT,
        glyph: WEIGHT,
        picture: WEIGHT,
    }),
    crystalCount: bounded(OPTION_BOUNDS.crystalCount).check(z.int()),
    isDrifting: z.boolean(),
    driftDepth: bounded(OPTION_BOUNDS.driftDepth),
    driftMelt: bounded(OPTION_BOUNDS.driftMelt),
    isScattering: z.boolean(),
    scatterRadius: bounded(OPTION_BOUNDS.scatterRadius),
    count: bounded(OPTION_BOUNDS.count).check(z.int()),
    density: bounded(OPTION_BOUNDS.density),
    size: boundedRange(OPTION_BOUNDS.size),
    speed: boundedRange(OPTION_BOUNDS.speed),
    wind: bounded(OPTION_BOUNDS.wind),
    gust: bounded(OPTION_BOUNDS.gust),
    sway: boundedRange(OPTION_BOUNDS.sway),
    rotation: boundedRange(OPTION_BOUNDS.rotation),
    opacity: boundedRange(OPTION_BOUNDS.opacity),
    color: z.array(z.string().check(z.regex(/^#[\da-f]{6}$/i))).check(z.minLength(1), z.maxLength(8)),
    parallax: z.boolean(),
    // zod's numbers are finite, and "every display frame" is Infinity.
    fps: z.union([z.number().check(z.positive()), z.literal(Infinity)]),
    maxDpr: z.number().check(z.gte(1), z.lte(3)),
    reducedMotion: z.enum(["static", "reduce", "ignore"]),
    pauseWhenHidden: z.boolean(),
    seed: z.number(),
};
