import { describe, expect, test } from "vitest";
import { INITIAL_OPTIONS } from "../../options";
import { DEFAULT_STATE } from "../constants";
import { readShareHash, toShareHash } from "../link";
import type { SharedState } from "../types";

function paramsOf(state: SharedState): URLSearchParams {
    return new URLSearchParams(toShareHash(state).slice(1));
}

describe("toShareHash", () => {
    test("is empty for an unchanged playground", () => {
        expect(toShareHash(DEFAULT_STATE)).toBe("");
    });

    test("names a target that isn't the default", () => {
        expect(toShareHash({ ...DEFAULT_STATE, mode: "page" })).toBe("#mode=page");
    });

    test("carries only the options that changed", () => {
        expect(toShareHash({ ...DEFAULT_STATE, options: { ...INITIAL_OPTIONS, count: 300 } })).toBe("#count=300");
    });

    test("writes a range as JSON", () => {
        const params = paramsOf({ ...DEFAULT_STATE, options: { ...INITIAL_OPTIONS, speed: [30, 120] } });

        expect(params.get("speed")).toBe("[30,120]");
    });

    test("writes every display frame as Infinity", () => {
        const params = paramsOf({ ...DEFAULT_STATE, options: { ...INITIAL_OPTIONS, fps: Infinity } });

        expect(params.get("fps")).toBe("Infinity");
    });
});

describe("readShareHash", () => {
    test("gives the defaults for an empty hash", () => {
        expect(readShareHash("")).toStrictEqual(DEFAULT_STATE);
    });

    test("gives back the state a link was made from", () => {
        const state: SharedState = {
            mode: "canvas",
            options: {
                ...INITIAL_OPTIONS,
                shapeWeights: { ...INITIAL_OPTIONS.shapeWeights, star: 2, crystals: 3 },
                crystalCount: 12,
                isDrifting: true,
                driftDepth: 60,
                isScattering: true,
                scatterRadius: 120,
                density: 1.5,
                speed: [30, 120],
                wind: -40,
                color: ["#ffffff", "#cfe8ff"],
                parallax: false,
                fps: Infinity,
                reducedMotion: "reduce",
                seed: 7,
            },
        };

        expect(readShareHash(toShareHash(state))).toStrictEqual(state);
    });

    test("reads a hash without its #", () => {
        expect(readShareHash("count=300").options.count).toBe(300);
    });

    test("keeps the default for a value beyond the panel's bounds", () => {
        expect(readShareHash("#count=1000000").options.count).toBe(INITIAL_OPTIONS.count);
    });

    test("keeps the default for a pixel ratio that would run out of memory", () => {
        expect(readShareHash("#maxDpr=100").options.maxDpr).toBe(INITIAL_OPTIONS.maxDpr);
    });

    test("keeps the default for a value that isn't JSON", () => {
        expect(readShareHash("#speed=[30").options.speed).toStrictEqual(INITIAL_OPTIONS.speed);
    });

    test("keeps the default for an upside-down range", () => {
        expect(readShareHash("#speed=[120,30]").options.speed).toStrictEqual(INITIAL_OPTIONS.speed);
    });

    test("keeps the default for colors that aren't hex", () => {
        expect(readShareHash('#color=["red"]').options.color).toStrictEqual(INITIAL_OPTIONS.color);
    });

    test("takes the good values of a partly broken link", () => {
        const { options } = readShareHash("#count=300&wind=strong");

        expect([options.count, options.wind]).toStrictEqual([300, INITIAL_OPTIONS.wind]);
    });

    test("ignores names it doesn't know", () => {
        expect(readShareHash("#snowballs=3")).toStrictEqual(DEFAULT_STATE);
    });

    test("keeps the default target for one it doesn't know", () => {
        expect(readShareHash("#mode=moon").mode).toBe(DEFAULT_STATE.mode);
    });
});
