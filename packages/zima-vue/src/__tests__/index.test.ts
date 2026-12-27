import * as core from "@zimaleto/zima";
import { describe, expect, test } from "vitest";
import * as vue from "../index";

describe("package entry", () => {
    test("re-exports drift(), so users need only this package", () => {
        expect(vue.drift).toBe(core.drift);
    });

    test("re-exports scatter(), so users need only this package", () => {
        expect(vue.scatter).toBe(core.scatter);
    });

    test("re-exports the core shapes, so users need only this package", () => {
        const shapes = [vue.dot, vue.star, vue.crystal, vue.dendrite, vue.bokeh, vue.crystals, vue.text, vue.image];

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
