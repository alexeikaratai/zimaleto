import { describe, expect, test } from "vitest";
import { INITIAL_OPTIONS, type PlaygroundOptions } from "../../options";
import { toSnippet } from "../snippet";

const CHANGED: PlaygroundOptions = {
    ...INITIAL_OPTIONS,
    shapeWeights: { ...INITIAL_OPTIONS.shapeWeights, star: 1 },
    isDrifting: true,
    count: 300,
    reducedMotion: "reduce",
};

describe("toSnippet in plain JavaScript", () => {
    test("covers the page with a bare call", () => {
        expect(toSnippet(INITIAL_OPTIONS, "page", "javascript")).toBe(
            'import { createSnow } from "@zimaleto/zima";\n\nconst snow = createSnow();\n',
        );
    });

    test("snows inside an element it finds", () => {
        expect(toSnippet(INITIAL_OPTIONS, "container", "javascript")).toContain(
            'createSnow(document.querySelector(".hero"));',
        );
    });

    test("snows on a canvas it finds", () => {
        expect(toSnippet(INITIAL_OPTIONS, "canvas", "javascript")).toContain(
            'createSnow(document.querySelector("canvas"));',
        );
    });

    test("passes the changed options and imports what they use", () => {
        expect(toSnippet(CHANGED, "page", "javascript")).toBe(
            [
                'import { createSnow, dot, drift, star } from "@zimaleto/zima";',
                "",
                "const snow = createSnow({",
                "    count: 300,",
                "    shapes: [dot, star],",
                "    ground: drift(),",
                '    reducedMotion: "reduce",',
                "});",
                "",
            ].join("\n"),
        );
    });
});

describe("toSnippet in React", () => {
    test("fills an element with a bare <Snowfall />", () => {
        expect(toSnippet(INITIAL_OPTIONS, "container", "react")).toBe(
            'import { Snowfall } from "@zimaleto/zima-react";\n\n<Snowfall />\n',
        );
    });

    test("covers the page with a fullscreen <Snowfall>", () => {
        expect(toSnippet(INITIAL_OPTIONS, "page", "react")).toContain("<Snowfall\n    fullscreen\n/>");
    });

    test("passes the changed options as props, strings without braces", () => {
        expect(toSnippet(CHANGED, "container", "react")).toBe(
            [
                'import { dot, drift, Snowfall, star } from "@zimaleto/zima-react";',
                "",
                "<Snowfall",
                "    count={300}",
                "    shapes={[dot, star]}",
                "    ground={drift()}",
                '    reducedMotion="reduce"',
                "/>",
                "",
            ].join("\n"),
        );
    });

    test("snows on a canvas of its own with useSnowfall()", () => {
        expect(toSnippet(INITIAL_OPTIONS, "canvas", "react")).toBe(
            [
                'import { useRef } from "react";',
                'import { useSnowfall } from "@zimaleto/zima-react";',
                "",
                "const canvasRef = useRef<HTMLCanvasElement>(null);",
                "useSnowfall(canvasRef);",
                "",
                "return <canvas ref={canvasRef} />;",
                "",
            ].join("\n"),
        );
    });

    test("hands useSnowfall() the changed options", () => {
        expect(toSnippet({ ...INITIAL_OPTIONS, count: 300 }, "canvas", "react")).toContain(
            "useSnowfall(canvasRef, {\n    count: 300,\n});",
        );
    });
});

describe("toSnippet in Vue", () => {
    test("fills an element with a bare <Snowfall />", () => {
        expect(toSnippet(INITIAL_OPTIONS, "container", "vue")).toBe(
            [
                '<script setup lang="ts">',
                'import { Snowfall } from "@zimaleto/zima-vue";',
                "</script>",
                "",
                "<template>",
                "    <Snowfall />",
                "</template>",
                "",
            ].join("\n"),
        );
    });

    test("covers the page with a fullscreen <Snowfall>", () => {
        expect(toSnippet(INITIAL_OPTIONS, "page", "vue")).toContain("    <Snowfall\n        fullscreen\n    />");
    });

    test("binds the changed options as kebab-case props, strings as plain attributes", () => {
        expect(toSnippet(CHANGED, "container", "vue")).toContain(
            [
                "    <Snowfall",
                '        :count="300"',
                '        :shapes="[dot, star]"',
                '        :ground="drift()"',
                '        reduced-motion="reduce"',
                "    />",
            ].join("\n"),
        );
    });

    test("quotes strings inside a bound value with single quotes", () => {
        const options: PlaygroundOptions = { ...INITIAL_OPTIONS, color: ["#fff", "#cfe8ff"] };

        expect(toSnippet(options, "container", "vue")).toContain(`:color="['#fff', '#cfe8ff']"`);
    });

    test("snows on a canvas of its own with useSnowfall()", () => {
        expect(toSnippet({ ...INITIAL_OPTIONS, count: 300 }, "canvas", "vue")).toBe(
            [
                '<script setup lang="ts">',
                'import { useSnowfall } from "@zimaleto/zima-vue";',
                'import { useTemplateRef } from "vue";',
                "",
                'const canvas = useTemplateRef<HTMLCanvasElement>("canvas");',
                "useSnowfall(canvas, {",
                "    count: 300,",
                "});",
                "</script>",
                "",
                "<template>",
                '    <canvas ref="canvas" />',
                "</template>",
                "",
            ].join("\n"),
        );
    });

    test("hands useSnowfall() no options when none changed", () => {
        expect(toSnippet(INITIAL_OPTIONS, "canvas", "vue")).toContain("useSnowfall(canvas);");
    });
});
