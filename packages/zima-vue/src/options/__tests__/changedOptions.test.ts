import { describe, expect, test } from "vitest";
import { blankShape } from "../../__tests__/support/snowMock";
import { changedOptions } from "../changedOptions";

describe("changedOptions", () => {
    test("returns only the options whose values changed", () => {
        expect(changedOptions({ count: 5, wind: 3 }, { count: 5, wind: 10 })).toStrictEqual({ wind: 10 });
    });

    test("returns undefined when nothing changed", () => {
        expect(changedOptions({ count: 5 }, { count: 5 })).toBeUndefined();
    });

    test("compares new but equal arrays and weighted shapes by value", () => {
        const previous = { color: ["#fff"], shapes: [{ shape: blankShape, weight: 2 }] };
        const next = { color: ["#fff"], shapes: [{ shape: blankShape, weight: 2 }] };

        expect(changedOptions(previous, next)).toBeUndefined();
    });

    test("sends a removed option as undefined, so the core restores its default", () => {
        expect(changedOptions({ count: 5, wind: 3 }, { count: 5 })).toStrictEqual({ wind: undefined });
    });

    test("treats an option set to undefined like one left out", () => {
        expect(changedOptions({ count: 5 }, { count: 5, wind: undefined })).toBeUndefined();
    });

    test("sends an added option", () => {
        expect(changedOptions({}, { wind: 3 })).toStrictEqual({ wind: 3 });
    });
});
