import type { ShapeName, TargetMode } from "../options";
import type { CodeFlavor, CopyStatus, PlainOption } from "./types";

export const FLAVORS: readonly CodeFlavor[] = ["react", "vue", "angular", "javascript"];

export const FLAVOR_LABELS: Record<CodeFlavor, string> = {
    react: "React",
    vue: "Vue",
    angular: "Angular",
    javascript: "JavaScript",
};

export const PACKAGES: Record<CodeFlavor, string> = {
    react: "@zimaleto/zima-react",
    vue: "@zimaleto/zima-vue",
    angular: "@zimaleto/zima-angular",
    javascript: "@zimaleto/zima",
};

/** Each shape as code, and the export it needs. The playground's picture is a data URL, so the code names a file. */
export const SHAPE_CODE: Record<Exclude<ShapeName, "crystals">, [code: string, name: string]> = {
    dot: ["dot", "dot"],
    star: ["star", "star"],
    crystal: ["crystal", "crystal"],
    dendrite: ["dendrite", "dendrite"],
    bokeh: ["bokeh", "bokeh"],
    glyph: ['text("❄")', "text"],
    picture: ['image("/snowflake.png")', "image"],
};

/** The element `createSnow()` gets for each target that isn't the page. */
export const JAVASCRIPT_TARGETS: Record<Exclude<TargetMode, "page">, string> = {
    container: 'document.querySelector(".hero")',
    canvas: 'document.querySelector("canvas")',
};

export const INDENT = "    ";

/** How long the copy status stays before it clears, in ms. */
export const STATUS_DURATION_MS = 2000;

export const STATUS_TEXT: Record<CopyStatus, string> = {
    idle: "",
    code: "Code copied.",
    link: "Link copied.",
    failed: "The browser didn't allow copying.",
};

/** The options that shape how the flakes look and move, in the order the code lists them after the amount. */
export const LOOK_OPTIONS: readonly PlainOption[] = ["size", "speed", "wind", "gust", "sway", "rotation", "opacity"];

/** The options about drawing and pausing, which the code lists last. */
export const RENDERING_OPTIONS: readonly PlainOption[] = [
    "parallax",
    "fps",
    "maxDpr",
    "reducedMotion",
    "pauseWhenHidden",
    "seed",
];
