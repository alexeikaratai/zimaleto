import { describe, expect, test, vi } from "vitest";
import { type DrawnFlake, recordDrawnFlakes } from "../../__tests__/support/canvas";
import { addCanvas, addContainer } from "../../__tests__/support/dom";
import { type StartedSnow, startSnow } from "../../__tests__/support/engine";
import { stubMediaQueries, stubPixelRatio } from "../../__tests__/support/media";
import { movePointer } from "../../__tests__/support/pointer";
import { normalizeOptions } from "../../options";
import { scatter } from "../scatter";

// One flake that barely falls, so any real move comes from the cursor.
function startStirredSnow(): StartedSnow {
    stubPixelRatio(1);

    return startSnow({ count: 1, size: 3, speed: 1, sway: 0, seed: 1, pointer: scatter() }, addContainer(200, 100));
}

// Sweeps the cursor past the flake, 5 px below it, and returns where the flake is drawn a frame later.
function sweepPastFlake({ snow, clock }: StartedSnow): [before: DrawnFlake, after: DrawnFlake] {
    const drawn = recordDrawnFlakes(snow.canvas);
    clock.tick();
    const before = drawn[drawn.length - 1] as DrawnFlake;
    const { left, top } = snow.canvas.getBoundingClientRect();

    movePointer(left + before.x - 30, top + before.y + 5);
    clock.tick();
    movePointer(left + before.x + 30, top + before.y + 5);
    clock.tick();
    clock.tick();

    return [before, drawn[drawn.length - 1] as DrawnFlake];
}

describe("scatter in a snowfall", () => {
    test("pushes the falling snow aside as the cursor sweeps through", () => {
        const started = startStirredSnow();

        const [before, after] = sweepPastFlake(started);

        expect(after.y).toBeLessThan(before.y - 1);
    });

    test("stops stirring the snow once update() takes it away", () => {
        const started = startStirredSnow();

        started.snow.update({ pointer: undefined });
        const [before, after] = sweepPastFlake(started);

        expect(after.y).toBeGreaterThanOrEqual(before.y);
    });

    test("stops following the pointer once the snowfall is destroyed", () => {
        const { snow } = startStirredSnow();
        const removeEventListener = vi.spyOn(window, "removeEventListener");

        snow.destroy();

        expect(removeEventListener).toHaveBeenCalledWith("pointermove", expect.any(Function));
    });

    test("stays off while the visitor asks for reduced motion", () => {
        stubMediaQueries({ isReducedMotion: true });

        const layer = scatter().start(addCanvas(), normalizeOptions({}));

        expect(layer).toBeUndefined();
    });

    test('stays on under reduced motion when the snowfall has reducedMotion: "ignore"', () => {
        stubMediaQueries({ isReducedMotion: true });

        const layer = scatter().start(addCanvas(), normalizeOptions({ reducedMotion: "ignore" }));
        layer?.stop();

        expect(layer).toBeDefined();
    });
});
