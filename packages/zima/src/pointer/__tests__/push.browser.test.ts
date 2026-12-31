import { describe, expect, test } from "vitest";
import { createFlake } from "../../__tests__/support/flake";
import {
    letItCoast,
    movePointer,
    type PointerPosition,
    startStirring,
    stirThrough,
} from "../../__tests__/support/pointer";
import type { GroundLayer } from "../../ground";

// A sweep from left to right along y = 60, 40 px in one frame: 2,500 px/s, a brisk move of the mouse.
const SWEEP: PointerPosition[] = [
    [80, 60],
    [120, 60],
];

describe("scatter pushing falling snow", () => {
    test("pushes a flake away from the cursor's path", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 50 });

        stirThrough(layer, [flake], SWEEP);
        letItCoast(layer, [flake], 1);

        expect(flake.y).toBeLessThan(50);
    });

    test("carries a flake on the path along the way the cursor went", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 60 });

        stirThrough(layer, [flake], SWEEP);
        letItCoast(layer, [flake], 1);

        expect([flake.x > 100, flake.y]).toStrictEqual([true, 60]);
    });

    test("leaves flakes beyond its reach alone", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 90 });

        stirThrough(layer, [flake], SWEEP);
        letItCoast(layer, [flake], 1);

        expect([flake.x, flake.y]).toStrictEqual([100, 90]);
    });

    test("lets the push fade until the flake is left to fall on its own", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 50 });
        stirThrough(layer, [flake], SWEEP);
        letItCoast(layer, [flake], 200);
        const settled = [flake.x, flake.y];

        letItCoast(layer, [flake], 1);

        expect([flake.x, flake.y]).toStrictEqual(settled);
    });

    test("takes a jump faster than any hand, such as leaving and coming back elsewhere, for no sweep", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 60 });

        stirThrough(
            layer,
            [flake],
            [
                [0, 60],
                [200, 60],
            ],
        );
        letItCoast(layer, [flake], 1);

        expect([flake.x, flake.y]).toStrictEqual([100, 60]);
    });

    test("leaves the snow alone while the pointer stays still", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 60 });
        letItCoast(layer, [flake], 1);

        movePointer(100, 60);
        letItCoast(layer, [flake], 3);

        expect([flake.x, flake.y]).toStrictEqual([100, 60]);
    });

    test("pushes falling snow over a ground that keeps no settled snow", () => {
        const layer = startStirring();
        const ground: GroundLayer = { fit() {}, settle() {}, draw() {} };
        const flakes = [createFlake({ x: 100, y: 50 })];

        stirThrough(layer, flakes, SWEEP, ground);
        letItCoast(layer, flakes, 1, ground);

        expect([flakes.length, (flakes[0]?.y ?? 50) < 50]).toStrictEqual([1, true]);
    });

    test("stops pushing once stopped", () => {
        const layer = startStirring();
        const flake = createFlake({ x: 100, y: 50 });
        letItCoast(layer, [flake], 1);

        layer.stop();
        stirThrough(layer, [flake], SWEEP);
        letItCoast(layer, [flake], 1);

        expect([flake.x, flake.y]).toStrictEqual([100, 50]);
    });
});
