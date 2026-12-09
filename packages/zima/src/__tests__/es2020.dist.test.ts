import { readFile } from "node:fs/promises";
import { parse } from "acorn";
import { describe, expect, test } from "vitest";

type BuiltFile = {
    name: string;
    sourceType: "module" | "script";
};

const BUILT_FILES: BuiltFile[] = [
    { name: "index.js", sourceType: "module" },
    { name: "zimaleto.iife.js", sourceType: "script" },
];

describe("browser target", () => {
    test.for(BUILT_FILES)("$name parses as ES2020", async ({ name, sourceType }) => {
        const code = await readFile(new URL(`../../dist/${name}`, import.meta.url), "utf8");

        expect(() => parse(code, { ecmaVersion: 2020, sourceType })).not.toThrow();
    });
});
