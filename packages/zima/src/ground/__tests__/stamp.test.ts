import { describe, expect, test, vi } from "vitest";
import { createFlake } from "../../__tests__/support/flake";
import { normalizeOptions } from "../../options";
import { STAMP_LIFT } from "../constants";
import { drift } from "../drift";

const stamp = vi.hoisted(() => vi.fn());

vi.mock("../driftLayer", () => ({
    createDriftLayer: () => ({ canvas: {}, pixelRatio: 1, fill() {}, stamp, sink() {} }),
}));

const WIDTH = 100;
const HEIGHT = 100;
const RADIUS = 4;

describe("a settling flake", () => {
    test("rests on the ground it fell on, half buried by the snow it brings", () => {
        const ground = drift().start(undefined);
        ground.fit(WIDTH, HEIGHT, 1, normalizeOptions({ size: RADIUS }));
        const flake = createFlake({ x: WIDTH / 2, y: HEIGHT - RADIUS, radius: RADIUS });
        const sprite = {} as HTMLCanvasElement;

        ground.settle(
            [flake],
            16,
            () => 0.5,
            () => sprite,
        );

        expect(stamp).toHaveBeenCalledWith(sprite, flake, WIDTH / 2, RADIUS * STAMP_LIFT);
    });
});
