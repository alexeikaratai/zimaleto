import { INITIAL_OPTIONS, type PlaygroundOptions } from "../options";
import { DEFAULT_STATE, MODE_KEY, MODE_SCHEMA, OPTION_SCHEMAS } from "./constants";
import type { SharedState } from "./types";

/** A value as the link writes it: strings and numbers as they are, so the link stays readable, the rest as JSON. */
function encodeValue(value: unknown): string {
    if (typeof value === "string") {
        return value;
    }

    // JSON has no Infinity, which "every display frame" uses.
    return value === Infinity ? "Infinity" : JSON.stringify(value);
}

function decodeValue(text: string): unknown {
    if (text === "Infinity") {
        return Infinity;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

/**
 * The hash of a link to this state: the target unless it's the default, and every option that differs from the
 * defaults. An unchanged playground gives an empty hash.
 */
export function toShareHash({ mode, options }: SharedState): string {
    const params = new URLSearchParams();

    if (mode !== DEFAULT_STATE.mode) {
        params.set(MODE_KEY, mode);
    }

    const defaults = new Map(Object.entries(INITIAL_OPTIONS));

    for (const [name, value] of Object.entries(options)) {
        const text = encodeValue(value);
        const isChanged = value !== undefined && text !== encodeValue(defaults.get(name));

        if (isChanged) {
            params.set(name, text);
        }
    }

    const query = params.toString();

    return query ? `#${query}` : "";
}

/**
 * The state a link's hash asks for. Each value has to pass its schema; one that doesn't, or that the hash leaves
 * out, keeps its default, so a broken or hand-edited link still opens the playground.
 */
export function readShareHash(hash: string): SharedState {
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const mode = MODE_SCHEMA.safeParse(params.get(MODE_KEY));
    const options: PlaygroundOptions = { ...INITIAL_OPTIONS };

    for (const [name, schema] of Object.entries(OPTION_SCHEMAS)) {
        const text = params.get(name);
        const result = text === null ? undefined : schema.safeParse(decodeValue(text));

        if (result?.success) {
            Object.assign(options, { [name]: result.data });
        }
    }

    return { mode: mode.success ? mode.data : DEFAULT_STATE.mode, options };
}
