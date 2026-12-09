import { readFile } from "node:fs/promises";
import { parse } from "acorn";
import { describe, expect, test } from "vitest";

describe("browser target", () => {
    test("the build parses as ES2020", async () => {
        const code = await readFile(new URL("../../dist/index.js", import.meta.url), "utf8");

        expect(() => parse(code, { ecmaVersion: 2020, sourceType: "module" })).not.toThrow();
    });
});
