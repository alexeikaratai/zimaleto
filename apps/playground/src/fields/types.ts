import type { CSSProperties, DOMAttributes, RefObject } from "react";

/** One option of a `SelectField`: the value it stands for and the text it shows. */
export type SelectChoice<Value extends string> = {
    value: Value;
    label: string;
};

/** Where a slider starts and ends, and the step its value moves by. */
export type SliderBounds = {
    min: number;
    max: number;
    step: number;
};

/** The two ends of a `RangeField`, as `[low, high]`. */
export type RangeValue = [number, number];

/** Which end of a range a drag moves. */
export type RangeEnd = "low" | "high";

/** Where the slider sits on the screen, horizontally. */
export type TrackBox = Pick<DOMRect, "left" | "width">;

/** Inline styles that also set the CSS custom properties a slider draws its fill with. */
export type SliderStyle = CSSProperties & Record<`--${string}`, number | string>;

/** What `useRangeDrag()` needs: the range, its bounds and where the changes go. */
export type RangeDragOptions = {
    value: RangeValue;
    bounds: SliderBounds;
    onChange: (value: RangeValue) => void;
};

/** The pointer handlers for the slider's area, and the refs that let a drag focus the end it moves. */
export type RangeDrag = {
    lowRef: RefObject<HTMLInputElement | null>;
    highRef: RefObject<HTMLInputElement | null>;
    pointerHandlers: Pick<
        DOMAttributes<HTMLDivElement>,
        "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel"
    >;
};
