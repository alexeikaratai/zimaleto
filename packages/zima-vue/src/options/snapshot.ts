import type { NamedValues } from "./types";

/**
 * A copy of option values that later changes to the originals don't reach, so a value edited in place still reads as
 * changed. Arrays and plain objects are copied all the way down; functions, such as custom shapes, and other objects
 * stay as they are, because they compare by identity.
 */
export function snapshot<Value>(value: Value): Value {
    if (Array.isArray(value)) {
        return value.map(snapshot) as Value;
    }

    if (value?.constructor !== Object) {
        return value;
    }

    const copy: NamedValues = {};

    for (const key in value) {
        copy[key] = snapshot(value[key]);
    }

    return copy as Value;
}
