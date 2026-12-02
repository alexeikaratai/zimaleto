import { isEqual } from "./isEqual";
import type { NamedValues } from "./types";

/**
 * The options that differ between two sets, by value. An option that is gone comes back as `undefined`, so the core
 * restores its default. Returns `undefined` when nothing changed.
 */
export function changedOptions(previous: NamedValues, next: NamedValues): NamedValues | undefined {
    let changes: NamedValues | undefined;

    for (const key in { ...previous, ...next }) {
        if (!isEqual(previous[key], next[key])) {
            changes = { ...changes, [key]: next[key] };
        }
    }

    return changes;
}
