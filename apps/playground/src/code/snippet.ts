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
 * The code that makes the snow the playground shows: the import and the call for the target, with every option that
 * differs from the defaults. React gets `<Snowfall>`, or `useSnowfall()` on a canvas; plain JavaScript gets
 * `createSnow()`.
 */
export function toSnippet(options: PlaygroundOptions, mode: TargetMode, flavor: CodeFlavor): string {
    const codes = toOptionCodes(options);
    const imports = codes.flatMap((code) => code.imports);

    if (flavor === "javascript") {
        return javascriptSnippet(codes, mode, imports);
    }

    return mode === "canvas" ? hookSnippet(codes, imports) : componentSnippet(codes, mode === "page", imports);
}
