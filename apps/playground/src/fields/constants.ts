import type { SliderStyle } from "./types";

/** The diameter of a slider's thumb, in px. The thumb's center stops half of it short of each end of the slider. */
export const THUMB_SIZE = 16;

/** Hands the thumb's size to the stylesheet, so the track and the thumbs line up with the drag's math. */
export const SLIDER_STYLE: SliderStyle = { "--thumb-size": `${THUMB_SIZE}px` };
