import * as core from "@zimaleto/zima";
import { describe, expect, test } from "vitest";
import * as angular from "../index";

describe("package entry", () => {
    test("re-exports drift(), so users need only this package", () => {
        expect(angular.drift).toBe(core.drift);
    });

    test("re-exports scatter(), so users need only this package", () => {
        expect(angular.scatter).toBe(core.scatter);
    });

    test("re-exports the core shapes, so users need only this package", () => {
        const shapes = [
            angular.dot,
            angular.star,
            angular.crystal,
            angular.dendrite,
            angular.bokeh,
            angular.crystals,
            angular.text,
            angular.image,
        ];

        expect(shapes).toStrictEqual([
            core.dot,
            core.star,
            core.crystal,
            core.dendrite,
            core.bokeh,
            core.crystals,
            core.text,
            core.image,
        ]);
    });
});
