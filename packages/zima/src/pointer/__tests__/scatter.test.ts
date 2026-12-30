import { describe, expect, test } from "vitest";
import { scatter } from "../scatter";

describe("scatter", () => {
    test("reaches 60 px by default", () => {
        const pointer = scatter();

        expect(pointer).toMatchObject({ radius: 60 });
    });

    test.each([-5, 0, Number.NaN, Number.POSITIVE_INFINITY])("turns a radius of %s into the default", (radius) => {
        const pointer = scatter({ radius });

        expect(pointer).toMatchObject({ radius: 60 });
    });

    test("gives equal plain data for the same options, so React sees no change", () => {
        const first = scatter({ radius: 80 });

        const second = scatter({ radius: 80 });

        expect(second).toStrictEqual(first);
    });

    test("can be called without a DOM, as during server rendering", () => {
        const createPointer = () => scatter({ radius: 80 });

        expect(createPointer).not.toThrow();
    });
});
