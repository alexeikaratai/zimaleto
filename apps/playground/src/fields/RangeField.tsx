import type { ChangeEvent, ReactElement } from "react";
import { SLIDER_STYLE } from "./constants";
import { moveEnd, ratioOf } from "./rangeMath";
import { SliderTrack } from "./SliderTrack";
import type { RangeValue, SliderBounds } from "./types";
import { useRangeDrag } from "./useRangeDrag";

export type RangeFieldProps = {
    label: string;
    value: RangeValue;
    min: number;
    max: number;
    step: number;
    unit?: string;
    onChange: (value: RangeValue) => void;
};

/**
 * One slider with two thumbs for a `[min, max]` range. Each thumb stops at the other, so the range never flips. Each
 * thumb is a range input of its own, which the keyboard and screen readers use; the pointer drags them together.
 */
export function RangeField({ label, value, min, max, step, unit = "", onChange }: RangeFieldProps): ReactElement {
    const [low, high] = value;
    const bounds: SliderBounds = { min, max, step };
    const { lowRef, highRef, pointerHandlers } = useRangeDrag({ value, bounds, onChange });
    const rangeText = low === high ? `${low}${unit}` : `${low} – ${high}${unit}`;

    function handleLowChange(event: ChangeEvent<HTMLInputElement>): void {
        onChange(moveEnd("low", event.currentTarget.valueAsNumber, value));
    }

    function handleHighChange(event: ChangeEvent<HTMLInputElement>): void {
        onChange(moveEnd("high", event.currentTarget.valueAsNumber, value));
    }

    return (
        <fieldset className="field">
            <legend className="field-legend">
                <span className="field-label">
                    {label}
                    <span
                        className="field-value"
                        aria-hidden
                    >
                        {rangeText}
                    </span>
                </span>
            </legend>
            <div
                className="slider slider-range"
                style={SLIDER_STYLE}
                {...pointerHandlers}
            >
                <SliderTrack
                    low={ratioOf(low, bounds)}
                    high={ratioOf(high, bounds)}
                />
                <input
                    ref={lowRef}
                    type="range"
                    aria-label={`${label}, minimum`}
                    aria-valuetext={`${low}${unit}`}
                    min={min}
                    max={max}
                    step={step}
                    value={low}
                    onChange={handleLowChange}
                />
                <input
                    ref={highRef}
                    type="range"
                    aria-label={`${label}, maximum`}
                    aria-valuetext={`${high}${unit}`}
                    min={min}
                    max={max}
                    step={step}
                    value={high}
                    onChange={handleHighChange}
                />
            </div>
        </fieldset>
    );
}
