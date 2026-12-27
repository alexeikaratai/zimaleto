import { dot, drift, scatter } from "@zimaleto/zima-react";
import { describe, expect, test } from "vitest";
import { INITIAL_OPTIONS } from "../constants";
import { toSnowOptions } from "../playgroundOptions";

describe("toSnowOptions", () => {
    test("turns the weights into the shapes option", () => {
        const options = toSnowOptions(INITIAL_OPTIONS);

        expect(options.shapes).toStrictEqual([{ shape: dot, weight: 1 }]);
    });

    test("leaves out the playground's own fields, which the core doesn't know", () => {
        const options = toSnowOptions(INITIAL_OPTIONS);

        const ownFields = [
            "shapeWeights",
            "crystalCount",
            "isDrifting",
            "driftDepth",
            "driftMelt",
            "isScattering",
            "scatterRadius",
        ];

        expect(ownFields.filter((field) => field in options)).toStrictEqual([]);
    });

    test("has no ground while the drift is off", () => {
        const options = toSnowOptions(INITIAL_OPTIONS);

        expect(options.ground).toBeUndefined();
    });

    test("turns the drift fields into a drift() ground", () => {
        const options = toSnowOptions({ ...INITIAL_OPTIONS, isDrifting: true, driftDepth: 60, driftMelt: 2 });

        expect(options.ground).toStrictEqual(drift({ depth: 60, melt: 2 }));
    });

    test("has no pointer while the scatter is off", () => {
        const options = toSnowOptions(INITIAL_OPTIONS);

        expect(options.pointer).toBeUndefined();
    });

    test("turns the scatter fields into a scatter() pointer", () => {
        const options = toSnowOptions({ ...INITIAL_OPTIONS, isScattering: true, scatterRadius: 120 });

        expect(options.pointer).toStrictEqual(scatter({ radius: 120 }));
    });
});
