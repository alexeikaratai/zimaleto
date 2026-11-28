import type { ReactElement } from "react";
import type { SliderStyle } from "./types";

export type SliderTrackProps = {
    /** Where the fill starts, from 0 at the slider's start to 1 at its end. */
    low: number;
    /** Where the fill ends, on the same scale. */
    high: number;
};

/** The track a slider's thumbs run on, filled between two points. It only shows: the inputs on top take the input. */
export function SliderTrack({ low, high }: SliderTrackProps): ReactElement {
    const fillStyle: SliderStyle = { "--low": low, "--high": high };

    return (
        <div
            className="slider-track"
            aria-hidden
        >
            <div
                className="slider-fill"
                style={fillStyle}
            />
        </div>
    );
}
