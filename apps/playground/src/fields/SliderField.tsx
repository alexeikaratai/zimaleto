import { type ChangeEvent, type ReactElement, useId } from "react";
import { SLIDER_STYLE } from "./constants";
import { ratioOf } from "./rangeMath";
import { SliderTrack } from "./SliderTrack";

export type SliderFieldProps = {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    unit?: string;
    onChange: (value: number) => void;
};

/** A slider with its label and its current value. Screen readers get the value with its unit from the slider itself. */
export function SliderField({ label, value, min, max, step, unit = "", onChange }: SliderFieldProps): ReactElement {
    const id = useId();
    const valueText = `${value}${unit}`;
    const fillEnd = ratioOf(value, { min, max, step });

    function handleChange(event: ChangeEvent<HTMLInputElement>): void {
        onChange(event.currentTarget.valueAsNumber);
    }

    return (
        <div className="field">
            <div className="field-label">
                <label htmlFor={id}>{label}</label>
                <span
                    className="field-value"
                    aria-hidden
                >
                    {valueText}
                </span>
            </div>
            <div
                className="slider"
                style={SLIDER_STYLE}
            >
                <SliderTrack
                    low={0}
                    high={fillEnd}
                />
                <input
                    id={id}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    aria-valuetext={valueText}
                    onChange={handleChange}
                />
            </div>
        </div>
    );
}
