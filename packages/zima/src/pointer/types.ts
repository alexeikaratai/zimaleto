import type { GroundLayer } from "../ground";
import type { Settings } from "../options";
import type { Flake, Random } from "../physics";

/**
 * The cursor at work in one snowfall. It's internal: only the core's own pointers implement it, so it can change in
 * any release.
 */
export type PointerLayer = {
    /**
     * Runs on every step, after the flakes moved and before the ground settles them. It may add flakes of its own to
     * `flakes` and take them out again.
     */
    move(flakes: Flake[], elapsedMs: number, random: Random, ground: GroundLayer | undefined): void;
    /** Stops following the pointer, and takes the flakes it added out of `flakes`. */
    stop(): void;
};

/** What the cursor does to the snow, such as `scatter()`. Its contents are internal and can change in any release. */
export type Pointer = {
    /** Starts following the pointer over `canvas`, or returns nothing while the visitor asks for reduced motion. */
    start(canvas: HTMLCanvasElement, settings: Settings): PointerLayer | undefined;
};

/** Options for `scatter()`. */
export type ScatterOptions = {
    /**
     * How far the cursor reaches, in CSS px. Falling flakes within it are pushed aside, and settled snow within 40% of
     * it is knocked loose.
     * @defaultValue 60
     */
    radius?: number | undefined;
};

/** The value `scatter()` returns: its options as plain data, and the function that starts it. */
export type ScatterPointer = Pointer & {
    radius: number;
};

/** The speed a flake picked up from the cursor, in CSS px per second. It fades away. */
export type Velocity = {
    x: number;
    y: number;
};
