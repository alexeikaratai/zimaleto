/** Which package the code uses: a framework wrapper, or the core on its own. */
export type CodeFlavor = "react" | "vue" | "angular" | "javascript";

/** One option as code: its name, its value written out, and the exports the value needs. */
export type OptionCode = {
    name: string;
    value: string;
    imports: string[];
};

/** What the last copy did, which the status line reports until it clears. */
export type CopyStatus = "idle" | "code" | "link" | "failed";

/** The copy status, and a way to copy a text that reports as `code` or `link`. */
export type Copier = {
    status: CopyStatus;
    copy: (text: string, kind: "code" | "link") => Promise<void>;
};

/** An option the panel sets that goes into the code as it is, when it differs from the default. */
export type PlainOption =
    | "count"
    | "size"
    | "speed"
    | "wind"
    | "gust"
    | "sway"
    | "rotation"
    | "opacity"
    | "parallax"
    | "fps"
    | "maxDpr"
    | "reducedMotion"
    | "pauseWhenHidden"
    | "seed";
