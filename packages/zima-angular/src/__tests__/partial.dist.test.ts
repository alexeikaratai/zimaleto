import { readFile } from "node:fs/promises";
import { describe, expect, test } from "vitest";

const BUNDLE_URL = new URL("../../dist/fesm2022/zimaleto-zima-angular.mjs", import.meta.url);

describe("build output", () => {
    test("declares the component and the directive for the app's linker", async () => {
        const code = await readFile(BUNDLE_URL, "utf8");

        expect(code.match(/ɵɵngDeclare(Component|Directive)\(/g)).toStrictEqual([
            "ɵɵngDeclareComponent(",
            "ɵɵngDeclareDirective(",
        ]);
    });

    test("holds no fully compiled definitions, which tie a build to one Angular version", async () => {
        const code = await readFile(BUNDLE_URL, "utf8");

        expect(code).not.toMatch(/ɵɵdefine(Component|Directive)\(/);
    });
});
