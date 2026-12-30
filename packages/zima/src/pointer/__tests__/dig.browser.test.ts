import { describe, expect, test } from "vitest";
import { createFlake } from "../../__tests__/support/flake";
import { letItCoast, type PointerPosition, startStirring, stirThrough } from "../../__tests__/support/pointer";
import { drift, GROWTH, type GroundLayer, type SettledSnow } from "../../ground";
import { normalizeOptions } from "../../options";
import type { Flake } from "../../physics";

const DEPTH = 30;
// Through the drift 20 px above the bottom, 80 px in one frame. With a reach of 20 px, the cursor digs 8 px around it,
// so the scoop's floor is 20 - 8 - 1 = 11 px above the bottom.
const DIG: PointerPosition[] = [
    [60, 80],
    [140, 80],
];
// How much snow a loose flake of radius 2 holds, in column-px.
const SNOW_PER_FLAKE = 2 * 2 * GROWTH;

function settledSnow(ground: GroundLayer): SettledSnow {
    return ground.settled?.() as SettledSnow;
}

// A drift under the 200 × 100 canvas of startStirring(), 30 px deep everywhere, with a picture to match.
function fillDrift(): GroundLayer {
    const ground = drift({ depth: 40 }).start(undefined);
    ground.fit(200, 100, 1, normalizeOptions({ size: 2 }));
    const [heights, { canvas }] = settledSnow(ground);
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    heights.fill(DEPTH);
    context.fillRect(0, canvas.height - DEPTH, canvas.width, DEPTH);

    return ground;
}

// How opaque the drift's picture is `x` px from the left and `height` px above the bottom, from 0 to 255.
function pictureAlpha(ground: GroundLayer, x: number, height: number): number {
    const [, { canvas }] = settledSnow(ground);
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;

    return context.getImageData(x, canvas.height - height, 1, 1).data[3] as number;
}

function heightsOf(flakes: Flake[]): number[] {
    return flakes.map((flake) => flake.y);
}

describe("scatter digging into settled snow", () => {
    test("scoops the drift down along the cursor's path", () => {
        const layer = startStirring();
        const ground = fillDrift();

        stirThrough(layer, [], DIG, ground);

        expect(settledSnow(ground)[0][25]).toBe(11);
    });

    test("clears the picture above the scoop and keeps it below", () => {
        const layer = startStirring();
        const ground = fillDrift();

        stirThrough(layer, [], DIG, ground);

        expect([pictureAlpha(ground, 100, 25), pictureAlpha(ground, 100, 5)]).toStrictEqual([0, 255]);
    });

    test("clears snow of a see-through color as fully as opaque snow", () => {
        const layer = startStirring();
        const ground = fillDrift();
        // The drift fills its bands with the snow's color, and the picture keeps it as its fill style.
        settledSnow(ground)[1].fill(0, 0, DEPTH, "rgba(255, 255, 255, 0.5)");

        stirThrough(layer, [], DIG, ground);

        // 5 px under the cursor, in the round bottom of the scoop.
        expect(pictureAlpha(ground, 100, 15)).toBe(0);
    });

    test("throws the snow it knocks loose up into the air", () => {
        const layer = startStirring();
        const ground = fillDrift();
        const flakes: Flake[] = [];
        stirThrough(layer, flakes, DIG, ground);
        const before = heightsOf(flakes);

        letItCoast(layer, flakes, 1, ground);

        expect([flakes.length > 0, flakes.every((flake, index) => flake.y < (before[index] as number))]).toStrictEqual([
            true,
            true,
        ]);
    });

    test("throws up a flake for each flake's worth of snow it knocks loose", () => {
        const layer = startStirring();
        const ground = fillDrift();
        const flakes: Flake[] = [];

        stirThrough(layer, flakes, DIG, ground);

        const removed = settledSnow(ground)[0].reduce((sum, height) => sum + DEPTH - height, 0);
        expect(flakes).toHaveLength(Math.floor(removed / SNOW_PER_FLAKE));
    });

    test("keeps at most 160 loose flakes in the air", () => {
        const layer = startStirring(20, { size: 1 });
        const ground = fillDrift();
        const flakes: Flake[] = [];

        stirThrough(layer, flakes, DIG, ground);

        expect(flakes).toHaveLength(160);
    });

    test("takes loose snow out once the ground took it back", () => {
        const layer = startStirring();
        const ground = fillDrift();
        const own = createFlake({ x: 10, y: 10 });
        const flakes = [own];
        stirThrough(layer, flakes, DIG, ground);
        const [, landed] = flakes as [Flake, Flake];
        const count = flakes.length;

        // As the drift does with a flake that settles: back to the top.
        landed.y = -landed.radius;
        letItCoast(layer, flakes, 1, ground);

        expect([flakes.length, flakes.includes(landed), flakes.includes(own)]).toStrictEqual([count - 1, false, true]);
    });

    test("throws up new snow after loose snow was trimmed away elsewhere", () => {
        const layer = startStirring(20, { size: 1 });
        const ground = fillDrift();
        const flakes: Flake[] = [];
        stirThrough(layer, flakes, DIG, ground);

        // As the snowfall does when it has more flakes than its count.
        flakes.length = 10;
        stirThrough(
            layer,
            flakes,
            [
                [10, 80],
                [50, 80],
            ],
            ground,
        );

        expect(flakes.length).toBeGreaterThan(10);
    });

    test("lets loose snow fly instead of pushing it back down", () => {
        const layer = startStirring();
        const ground = fillDrift();
        const flakes: Flake[] = [];
        stirThrough(layer, flakes, DIG, ground);

        // Up and away, then straight down through the snow it threw up.
        stirThrough(
            layer,
            flakes,
            [
                [100, 0],
                [100, 79],
            ],
            ground,
        );
        const before = heightsOf(flakes);
        letItCoast(layer, flakes, 1, ground);

        expect(flakes.every((flake, index) => flake.y < (before[index] as number))).toBe(true);
    });

    test("takes its loose snow out of the air when it stops", () => {
        const layer = startStirring();
        const ground = fillDrift();
        const own = createFlake({ x: 10, y: 10 });
        const flakes = [own];
        stirThrough(layer, flakes, DIG, ground);

        layer.stop();

        expect(flakes).toStrictEqual([own]);
    });
});
