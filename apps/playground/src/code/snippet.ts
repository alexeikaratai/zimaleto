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

/**
 * A prop in a Vue template: kebab-case, a string as a plain attribute, anything else bound with single quotes inside.
 */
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
 * An input in an Angular template. A value that needs an import can't appear in a template, so it binds a field of the
 * same name; a string is a plain attribute, and anything else is bound with single quotes inside.
 */
function angularAttribute({ name, value, imports }: OptionCode): string {
    if (imports.length > 0) {
        return `[${name}]="${name}"`;
    }

    return value.startsWith('"') ? `${name}=${value}` : `[${name}]="${value.replaceAll('"', "'")}"`;
}

function angularFile(exports: string[], template: string, fields: string[]): string {
    const body =
        fields.length === 0
            ? ["export class Snow {}"]
            : ["export class Snow {", ...fields.map((field) => `${INDENT}${field}`), "}"];

    return [
        'import { Component } from "@angular/core";',
        importLine(exports, "angular"),
        "",
        "@Component({",
        `${INDENT}selector: "app-snow",`,
        `${INDENT}imports: [${exports[0]}],`,
        `${INDENT}template: ${template},`,
        "})",
        ...body,
        "",
    ].join("\n");
}

function angularComponentSnippet(codes: OptionCode[], isFullscreen: boolean, imports: string[]): string {
    const attributes = [...(isFullscreen ? ["fullscreen"] : []), ...codes.map(angularAttribute)];
    const fields = codes
        .filter((code) => code.imports.length > 0)
        .map(({ name, value }) => `protected readonly ${name} = ${value};`);
    const template =
        attributes.length === 0
            ? '"<zima-snowfall />"'
            : [
                  "`",
                  `${INDENT}${INDENT}<zima-snowfall`,
                  ...attributes.map((attribute) => `${INDENT}${INDENT}${INDENT}${attribute}`),
                  `${INDENT}${INDENT}/>`,
                  `${INDENT}\``,
              ].join("\n");

    return angularFile(["Snowfall", ...imports], template, fields);
}

function angularDirectiveSnippet(codes: OptionCode[], imports: string[]): string {
    if (codes.length === 0) {
        return angularFile(["SnowfallDirective"], '"<canvas zimaSnowfall></canvas>"', []);
    }

    const options = objectLiteral(codes).replaceAll("\n", `\n${INDENT}`);

    return angularFile(["SnowfallDirective", ...imports], `'<canvas [zimaSnowfall]="options"></canvas>'`, [
        `protected readonly options = ${options};`,
    ]);
}

/**
 * The code that makes the snow the playground shows: the import and the call for the target, with every option that
 * differs from the defaults. React and Vue get `<Snowfall>`, or `useSnowfall()` on a canvas; Angular gets
 * `<zima-snowfall>`, or `zimaSnowfall` on a canvas; plain JavaScript gets `createSnow()`.
 */
export function toSnippet(options: PlaygroundOptions, mode: TargetMode, flavor: CodeFlavor): string {
    const codes = toOptionCodes(options);
    const imports = codes.flatMap((code) => code.imports);

    if (flavor === "javascript") {
        return javascriptSnippet(codes, mode, imports);
    }

    if (flavor === "angular") {
        return mode === "canvas"
            ? angularDirectiveSnippet(codes, imports)
            : angularComponentSnippet(codes, mode === "page", imports);
    }

    if (flavor === "vue") {
        return mode === "canvas"
            ? vueComposableSnippet(codes, imports)
            : vueComponentSnippet(codes, mode === "page", imports);
    }

    return mode === "canvas" ? hookSnippet(codes, imports) : componentSnippet(codes, mode === "page", imports);
}
