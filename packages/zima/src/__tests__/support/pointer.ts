import { onTestFinished } from "vitest";
import type { GroundLayer } from "../../ground";
import { normalizeOptions, type SnowOptions } from "../../options";
import type { Flake } from "../../physics";
import { type PointerLayer, scatter } from "../../pointer";
import { addCanvas } from "./dom";

/** One frame at 60 fps, in ms. */
export const STEP_MS = 16;

/** Where the cursor goes, in client px, which are canvas px for `startStirring()`. */
export type PointerPosition = [x: number, y: number];

/** Moves the pointer to `x`, `y` in client px, as the browser reports a mouse that moved. */
export function movePointer(x: number, y: number): void {
    dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y }));
}

/**
 * Starts `scatter({ radius })` over a 200 × 100 canvas in the top left corner of the viewport, so client px are canvas
 * px, with flakes of radius 2. It stops after the test.
 */
export function startStirring(radius = 20, options: SnowOptions = {}): PointerLayer {
    const canvas = addCanvas("position: fixed; left: 0; top: 0; width: 200px; height: 100px");
    const settings = normalizeOptions({ size: 2, reducedMotion: "ignore", ...options });
    const layer = scatter({ radius }).start(canvas, settings) as PointerLayer;
    onTestFinished(() => layer.stop());

    return layer;
}

/** Runs one step per position, with the pointer moved there first. */
export function stirThrough(
    layer: PointerLayer,
    flakes: Flake[],
    positions: PointerPosition[],
    ground?: GroundLayer,
): void {
    for (const [x, y] of positions) {
        movePointer(x, y);
        layer.move(flakes, STEP_MS, () => 0.5, ground);
    }
}

/** Runs `count` steps with the pointer left where it is. */
export function letItCoast(layer: PointerLayer, flakes: Flake[], count: number, ground?: GroundLayer): void {
    for (let step = 0; step < count; step += 1) {
        layer.move(flakes, STEP_MS, () => 0.5, ground);
    }
}
