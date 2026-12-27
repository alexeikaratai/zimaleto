import { describe, expect, test } from "vitest";
import { INITIAL_OPTIONS, type PlaygroundOptions } from "../../options";
import { formatValue, toOptionCodes } from "../optionCode";

function codesFor(changes: Partial<PlaygroundOptions>): Record<string, string> {
    const codes = toOptionCodes({ ...INITIAL_OPTIONS, ...changes });

    return Object.fromEntries(codes.map((code) => [code.name, code.value]));
}

function importsFor(changes: Partial<PlaygroundOptions>): string[] {
    return toOptionCodes({ ...INITIAL_OPTIONS, ...changes }).flatMap((code) => code.imports);
}

function weights(changes: Partial<PlaygroundOptions["shapeWeights"]>): Partial<PlaygroundOptions> {
    return { shapeWeights: { ...INITIAL_OPTIONS.shapeWeights, ...changes } };
}

describe("formatValue", () => {
    test("quotes a string", () => {
        expect(formatValue("reduce")).toBe('"reduce"');
    });

    test("writes a list in brackets", () => {
        expect(formatValue([30, 120])).toBe("[30, 120]");
    });

    test("writes numbers and booleans as they are", () => {
        expect([formatValue(Infinity), formatValue(false)]).toStrictEqual(["Infinity", "false"]);
    });
});

describe("toOptionCodes", () => {
    test("leaves out every default", () => {
        expect(toOptionCodes(INITIAL_OPTIONS)).toStrictEqual([]);
    });

    test("writes a changed option", () => {
        expect(codesFor({ count: 300, speed: [30, 120] })).toStrictEqual({ count: "300", speed: "[30, 120]" });
    });

    test("writes the density instead of the count", () => {
        expect(codesFor({ count: 300, density: 1.5 })).toStrictEqual({ density: "1.5" });
    });

    test("writes a single color on its own", () => {
        expect(codesFor({ color: ["#cfe8ff"] })).toStrictEqual({ color: '"#cfe8ff"' });
    });

    test("writes several colors as a list", () => {
        expect(codesFor({ color: ["#ffffff", "#cfe8ff"] })).toStrictEqual({ color: '["#ffffff", "#cfe8ff"]' });
    });

    test("writes the rendering options with their values", () => {
        expect(codesFor({ parallax: false, fps: Infinity, reducedMotion: "reduce", seed: 7 })).toStrictEqual({
            parallax: "false",
            fps: "Infinity",
            reducedMotion: '"reduce"',
            seed: "7",
        });
    });

    test("lists the options in a fixed order", () => {
        const codes = toOptionCodes({
            ...INITIAL_OPTIONS,
            seed: 7,
            isScattering: true,
            isDrifting: true,
            wind: 20,
            count: 300,
        });

        expect(codes.map((code) => code.name)).toStrictEqual(["count", "wind", "ground", "pointer", "seed"]);
    });
});

describe("toOptionCodes for shapes", () => {
    test("leaves out dots alone, the default, at any weight", () => {
        expect(codesFor(weights({ dot: 3 }))).toStrictEqual({});
    });

    test("leaves out a mix with every weight at 0, which falls back to dots", () => {
        expect(codesFor(weights({ dot: 0 }))).toStrictEqual({});
    });

    test("writes a single shape without a weight", () => {
        expect([codesFor(weights({ dot: 0, star: 2 })), importsFor(weights({ dot: 0, star: 2 }))]).toStrictEqual([
            { shapes: "star" },
            ["star"],
        ]);
    });

    test("writes a weight of 1 as the bare shape and other weights in full", () => {
        expect(codesFor(weights({ star: 2 }))).toStrictEqual({ shapes: "[dot, { shape: star, weight: 2 }]" });
    });

    test("writes generated crystals on their own as the call", () => {
        expect(codesFor({ ...weights({ dot: 0, crystals: 1 }), crystalCount: 8 })).toStrictEqual({
            shapes: "crystals(8)",
        });
    });

    test("spreads generated crystals into a list when each keeps a weight of 1", () => {
        expect(codesFor({ ...weights({ crystals: 8 }), crystalCount: 8 })).toStrictEqual({
            shapes: "[dot, ...crystals(8)]",
        });
    });

    test("shares the crystals' weight among them, as the playground does", () => {
        expect(codesFor({ ...weights({ crystals: 3 }), crystalCount: 8 })).toStrictEqual({
            shapes: "[dot, ...crystals(8).map((shape) => ({ shape, weight: 3 / 8 }))]",
        });
    });

    test("writes the text and picture shapes as calls, with a file for the picture", () => {
        const changes = weights({ glyph: 1, picture: 1 });

        expect([codesFor(changes), importsFor(changes)]).toStrictEqual([
            { shapes: '[dot, text("❄"), image("/snowflake.png")]' },
            ["dot", "text", "image"],
        ]);
    });
});

describe("toOptionCodes for the ground", () => {
    test("leaves it out while the snow doesn't pile up", () => {
        expect(codesFor({ driftDepth: 60 })).toStrictEqual({});
    });

    test("writes a default drift as a bare call", () => {
        expect([codesFor({ isDrifting: true }), importsFor({ isDrifting: true })]).toStrictEqual([
            { ground: "drift()" },
            ["drift"],
        ]);
    });

    test("writes the drift's changed settings", () => {
        expect(codesFor({ isDrifting: true, driftDepth: 60, driftMelt: 2 })).toStrictEqual({
            ground: "drift({ depth: 60, melt: 2 })",
        });
    });
});

describe("toOptionCodes for the pointer", () => {
    test("leaves it out while the cursor doesn't stir the snow", () => {
        expect(codesFor({ scatterRadius: 120 })).toStrictEqual({});
    });

    test("writes a default scatter as a bare call", () => {
        expect([codesFor({ isScattering: true }), importsFor({ isScattering: true })]).toStrictEqual([
            { pointer: "scatter()" },
            ["scatter"],
        ]);
    });

    test("writes the scatter's changed reach", () => {
        expect(codesFor({ isScattering: true, scatterRadius: 120 })).toStrictEqual({
            pointer: "scatter({ radius: 120 })",
        });
    });
});
