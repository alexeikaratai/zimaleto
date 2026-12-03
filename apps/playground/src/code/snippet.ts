import type { PlaygroundOptions, TargetMode } from "../options";
import { INDENT, JAVASCRIPT_TARGETS, PACKAGES } from "./constants";
import { toOptionCodes } from "./optionCode";
import type { CodeFlavor, OptionCode } from "./types";

function importLine(names: string[], flavor: CodeFlavor): string {
    const sorted = [...new Set(names)].sort((first, second) => first.localeCompare(second));

    return `import { ${sorted.join(", ")} } from "${PACKAGES[flavor]}";`;
}

function objectLiteral(codes: OptionCode[]): string {
    const lines = codes.map((code) => `${INDENT}${code.name}: ${code.value},`);

    return `{\n${lines.join("\n")}\n}`;
}

function jsxAttribute({ name, value }: OptionCode): string {
    return value.startsWith('"') ? `${name}=${value}` : `${name}={${value}}`;
}

function javascriptSnippet(codes: OptionCode[], mode: TargetMode, imports: string[]): string {
    const target = mode === "page" ? [] : [JAVASCRIPT_TARGETS[mode]];
    const options = codes.length === 0 ? [] : [objectLiteral(codes)];

    return `${importLine(["createSnow", ...imports], "javascript")}\n\nconst snow = createSnow(${[...target, ...options].join(", ")});\n`;
}

function hookSnippet(codes: OptionCode[], imports: string[]): string {
    const options = codes.length === 0 ? "" : `, ${objectLiteral(codes)}`;

    return [
        'import { useRef } from "react";',
        importLine(["useSnowfall", ...imports], "react"),
        "",
        "const canvasRef = useRef<HTMLCanvasElement>(null);",
        `useSnowfall(canvasRef${options});`,
        "",
        "return <canvas ref={canvasRef} />;",
        "",
    ].join("\n");
}

function componentSnippet(codes: OptionCode[], isFullscreen: boolean, imports: string[]): string {
    const attributes = [...(isFullscreen ? ["fullscreen"] : []), ...codes.map(jsxAttribute)];
    const element =
        attributes.length === 0
            ? "<Snowfall />"
            : `<Snowfall\n${attributes.map((attribute) => `${INDENT}${attribute}`).join("\n")}\n/>`;

    return `${importLine(["Snowfall", ...imports], "react")}\n\n${element}\n`;
}

/** A prop in a Vue template: kebab-case, a string as a plain attribute, anything else bound with single quotes inside. */
function vueAttribute({ name, value }: OptionCode): string {
    const attribute = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

    return value.startsWith('"') ? `${attribute}=${value}` : `:${attribute}="${value.replaceAll('"', "'")}"`;
}

function vueFile(script: string[], template: string): string {
    const lines = ['<script setup lang="ts">', ...script, "</script>", "", "<template>", template, "</template>", ""];

    return lines.join("\n");
}

function vueComposableSnippet(codes: OptionCode[], imports: string[]): string {
    const options = codes.length === 0 ? "" : `, ${objectLiteral(codes)}`;

    return vueFile(
        [
            importLine(["useSnowfall", ...imports], "vue"),
            'import { useTemplateRef } from "vue";',
            "",
            'const canvas = useTemplateRef<HTMLCanvasElement>("canvas");',
            `useSnowfall(canvas${options});`,
        ],
        `${INDENT}<canvas ref="canvas" />`,
    );
}

function vueComponentSnippet(codes: OptionCode[], isFullscreen: boolean, imports: string[]): string {
    const attributes = [...(isFullscreen ? ["fullscreen"] : []), ...codes.map(vueAttribute)];
    const attributeLines = attributes.map((attribute) => `${INDENT}${INDENT}${attribute}`);
    const element =
        attributes.length === 0
            ? `${INDENT}<Snowfall />`
            : [`${INDENT}<Snowfall`, ...attributeLines, `${INDENT}/>`].join("\n");

    return vueFile([importLine(["Snowfall", ...imports], "vue")], element);
}

/**
 * The code that makes the snow the playground shows: the import and the call for the target, with every option that
 * differs from the defaults. React and Vue get `<Snowfall>`, or `useSnowfall()` on a canvas; plain JavaScript gets
 * `createSnow()`.
 */
export function toSnippet(options: PlaygroundOptions, mode: TargetMode, flavor: CodeFlavor): string {
    const codes = toOptionCodes(options);
    const imports = codes.flatMap((code) => code.imports);

    if (flavor === "javascript") {
        return javascriptSnippet(codes, mode, imports);
    }

    if (flavor === "vue") {
        return mode === "canvas"
            ? vueComposableSnippet(codes, imports)
            : vueComponentSnippet(codes, mode === "page", imports);
    }

    return mode === "canvas" ? hookSnippet(codes, imports) : componentSnippet(codes, mode === "page", imports);
}
