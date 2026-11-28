import type { RangeEnd, RangeValue, SliderBounds, TrackBox } from "./types";

/** How far a value lies between the bounds, from 0 at `min` to 1 at `max`. */
export function ratioOf(value: number, { min, max }: SliderBounds): number {
    return (value - min) / (max - min);
}

/**
 * The value under the pointer, snapped to the step and kept within the bounds. The thumb's center stops half a thumb
 * short of each end, so that's where `min` and `max` lie.
 */
export function valueAt(clientX: number, track: TrackBox, thumbSize: number, { min, max, step }: SliderBounds): number {
    const travel = track.width - thumbSize;
    const ratio = Math.min(Math.max((clientX - track.left - thumbSize / 2) / travel, 0), 1);
    const steps = Math.round((ratio * (max - min)) / step);
    // Rounding to the step's decimals keeps 0.1 + 0.2 from showing up as 0.30000000000000004.
    const decimals = String(step).split(".")[1]?.length ?? 0;

    return Number((min + steps * step).toFixed(decimals));
}

/**
 * The end a press at this value moves: the nearer one, or the one on its side when the value is outside the range.
 * With no nearer end, as when both ends meet, the drag's direction decides later.
 */
export function pickEnd(value: number, [low, high]: RangeValue): RangeEnd | undefined {
    const toLow = Math.abs(value - low);
    const toHigh = Math.abs(high - value);

    if (value < low || toLow < toHigh) {
        return "low";
    }

    if (value > high || toHigh < toLow) {
        return "high";
    }

    return undefined;
}

/** The range with one end moved to the value. An end stops at the other, so the range never flips. */
export function moveEnd(end: RangeEnd, value: number, [low, high]: RangeValue): RangeValue {
    return end === "low" ? [Math.min(value, high), high] : [low, Math.max(value, low)];
}
