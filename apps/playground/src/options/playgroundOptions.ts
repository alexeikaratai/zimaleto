import { drift, type SnowOptions, scatter } from "@zimaleto/zima-react";
import { toShapes } from "./shapes";
import type { PlaygroundOptions } from "./types";

/**
 * The snow options for the playground state: the weights and the crystal count become the `shapes` list, the drift
 * fields the `ground`, and the scatter fields the `pointer`.
 */
export function toSnowOptions(options: PlaygroundOptions): SnowOptions {
    const {
        shapeWeights,
        crystalCount,
        isDrifting,
        driftDepth,
        driftMelt,
        isScattering,
        scatterRadius,
        ...coreOptions
    } = options;
    // drift() and scatter() return plain data, so a new but equal value on every render doesn't reach the snowfall.
    const ground = isDrifting ? drift({ depth: driftDepth, melt: driftMelt }) : undefined;
    const pointer = isScattering ? scatter({ radius: scatterRadius }) : undefined;

    return { ...coreOptions, shapes: toShapes(shapeWeights, crystalCount), ground, pointer };
}
