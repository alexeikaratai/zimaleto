import { describe, expect, test } from "vitest";
import { moveEnd, pickEnd, ratioOf, valueAt } from "../rangeMath";
import type { SliderBounds, TrackBox } from "../types";

// A track whose thumb, 16 px wide, travels 200 px: from x = 108 at the minimum to x = 308 at the maximum.
const TRACK: TrackBox = { left: 100, width: 216 };
const THUMB = 16;
const PERCENT: SliderBounds = { min: 0, max: 100, step: 1 };

describe("ratioOf", () => {
    test("is 0 at the minimum", () => {
        expect(ratioOf(-300, { min: -300, max: 300, step: 5 })).toBe(0);
    });

    test("is the share of the way to the maximum", () => {
        expect(ratioOf(150, { min: -300, max: 300, step: 5 })).toBe(0.75);
    });
});

describe("valueAt", () => {
    test("is the minimum under the thumb's first position", () => {
        expect(valueAt(108, TRACK, THUMB, PERCENT)).toBe(0);
    });

    test("is the maximum under the thumb's last position", () => {
        expect(valueAt(308, TRACK, THUMB, PERCENT)).toBe(100);
    });

    test("follows the pointer in between", () => {
        expect(valueAt(158, TRACK, THUMB, PERCENT)).toBe(25);
    });

    test("stays at the minimum left of the slider", () => {
        expect(valueAt(20, TRACK, THUMB, PERCENT)).toBe(0);
    });

    test("stays at the maximum right of the slider", () => {
        expect(valueAt(400, TRACK, THUMB, PERCENT)).toBe(100);
    });

    test("snaps to the nearest step", () => {
        expect(valueAt(171, TRACK, THUMB, { min: 0, max: 100, step: 10 })).toBe(30);
    });

    test("counts the steps from the minimum", () => {
        expect(valueAt(158, TRACK, THUMB, { min: -360, max: 360, step: 10 })).toBe(-180);
    });

    test("keeps a fractional step's decimals exact", () => {
        expect(valueAt(138, TRACK, THUMB, { min: 0, max: 1, step: 0.05 })).toBe(0.15);
    });
});

describe("pickEnd", () => {
    test("picks the low end for a press below the range", () => {
        expect(pickEnd(10, [40, 40])).toBe("low");
    });

    test("picks the high end for a press above the range", () => {
        expect(pickEnd(70, [40, 40])).toBe("high");
    });

    test("picks the nearer end inside the range", () => {
        expect([pickEnd(30, [20, 60]), pickEnd(50, [20, 60])]).toStrictEqual(["low", "high"]);
    });

    test("leaves it to the drag when both ends meet under the press", () => {
        expect(pickEnd(40, [40, 40])).toBeUndefined();
    });

    test("leaves it to the drag for a press halfway between the ends", () => {
        expect(pickEnd(40, [20, 60])).toBeUndefined();
    });
});

describe("moveEnd", () => {
    test("moves the low end", () => {
        expect(moveEnd("low", 30, [20, 60])).toStrictEqual([30, 60]);
    });

    test("stops the low end at the high end", () => {
        expect(moveEnd("low", 80, [20, 60])).toStrictEqual([60, 60]);
    });

    test("moves the high end", () => {
        expect(moveEnd("high", 70, [20, 60])).toStrictEqual([20, 70]);
    });

    test("stops the high end at the low end", () => {
        expect(moveEnd("high", 10, [20, 60])).toStrictEqual([20, 20]);
    });
});
