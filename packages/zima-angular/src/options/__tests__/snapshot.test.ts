import { drift, scatter } from "@zimaleto/zima";
import { describe, expect, test } from "vitest";
import { blankShape } from "../../__tests__/support/snowMock";
import { snapshot } from "../snapshot";

describe("snapshot", () => {
    test("copies arrays, so later changes to the original don't reach the copy", () => {
        const color = ["#fff"];
        const copy = snapshot(color);

        color.push("#9cf");

        expect(copy).toStrictEqual(["#fff"]);
    });

    test("copies plain objects inside arrays", () => {
        const shapes = [{ shape: blankShape, weight: 2 }];
        const copy = snapshot(shapes);

        shapes[0] = { shape: blankShape, weight: 5 };

        expect(copy).toStrictEqual([{ shape: blankShape, weight: 2 }]);
    });

    test("keeps functions, such as custom shapes, as they are", () => {
        expect(snapshot([blankShape])[0]).toBe(blankShape);
    });

    test("copies a drift() value into one with the same options and start()", () => {
        const ground = drift({ depth: 30 });

        expect(snapshot(ground)).toStrictEqual(ground);
    });

    test("copies a scatter() value into one with the same options and start()", () => {
        const pointer = scatter({ radius: 80 });

        expect(snapshot(pointer)).toStrictEqual(pointer);
    });

    test("keeps objects that aren't plain data as they are", () => {
        const date = new Date(0);

        expect(snapshot(date)).toBe(date);
    });
});
