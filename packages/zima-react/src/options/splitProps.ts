import { OPTION_NAMES } from "./constants";
import type { NamedValues } from "./types";

/** Splits props into the snowfall's options and the rest, which go to the canvas. */
export function splitProps(props: NamedValues): [options: NamedValues, canvasProps: NamedValues] {
    const options: NamedValues = {};
    const canvasProps: NamedValues = {};

    for (const [name, value] of Object.entries(props)) {
        // Inherited names such as toString read as functions, never true, so this needs no Object.hasOwn() (ES2022).
        if (OPTION_NAMES[name] === true) {
            options[name] = value;
        } else {
            canvasProps[name] = value;
        }
    }

    return [options, canvasProps];
}
