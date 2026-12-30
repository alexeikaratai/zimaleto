import { booleanAttribute, Component, computed, ElementRef, inject, input } from "@angular/core";
import { connectSnowfall } from "../lifecycle";
import { FULLSCREEN_Z_INDEX, LAYER_STYLE } from "./constants";
import type { EveryOption, FlagInput, OptionInput } from "./types";

/**
 * A layer with snow falling in it. By default it fills the nearest ancestor with a `position` other than `static`;
 * `fullscreen` covers the viewport instead. Clicks pass through either way, and `class` and `style` style the layer.
 * Inputs compare by value, but custom shapes compare by identity, so create them once.
 *
 * @example
 * <zima-snowfall fullscreen [count]="200" [wind]="15" [shapes]="shapes" [paused]="isPaused()" />
 */
@Component({
    selector: "zima-snowfall",
    template: "",
    host: {
        "aria-hidden": "true",
        style: LAYER_STYLE,
        "[style.position]": "fullscreen() ? 'fixed' : 'absolute'",
        "[style.z-index]": `fullscreen() ? ${FULLSCREEN_Z_INDEX} : null`,
    },
})
export class Snowfall {
    /** Number of flakes. Ignored when `density` is set. Defaults to 150. */
    readonly count: OptionInput<"count"> = input();
    /** Flakes per 100×100 CSS px, recomputed when the layer resizes. Takes precedence over `count`. */
    readonly density: OptionInput<"density"> = input();
    /** Flake radius in CSS px. Defaults to `[2, 5]`. */
    readonly size: OptionInput<"size"> = input();
    /** Fall speed in px/s. Defaults to `[30, 80]`. */
    readonly speed: OptionInput<"speed"> = input();
    /** Constant horizontal drift in px/s; negative values blow to the left. Defaults to 0. */
    readonly wind: OptionInput<"wind"> = input();
    /** Amplitude of smooth wind variation over time, in px/s. Defaults to 0. */
    readonly gust: OptionInput<"gust"> = input();
    /** Amplitude of each flake's horizontal wobble, in px. Defaults to `[5, 20]`. */
    readonly sway: OptionInput<"sway"> = input();
    /** Spin in degrees per second; `0` turns rotation off. Defaults to `[-90, 90]`. */
    readonly rotation: OptionInput<"rotation"> = input();
    /** Flake opacity, from 0 to 1. Defaults to `[0.6, 1]`. */
    readonly opacity: OptionInput<"opacity"> = input();
    /** One CSS color, or a list from which each flake picks one at random. Defaults to `"#fff"`. */
    readonly color: OptionInput<"color"> = input();
    /** Shape variants, each picked in proportion to its weight. Defaults to `[dot]`. */
    readonly shapes: OptionInput<"shapes"> = input();
    /** What happens to flakes at the bottom: unset, they come back at the top; `drift()` lets them settle. */
    readonly ground: OptionInput<"ground"> = input();
    /**
     * What the cursor does to the snow: unset, nothing; `scatter()` pushes flakes aside and knocks settled snow loose.
     */
    readonly pointer: OptionInput<"pointer"> = input();
    /** Bigger flakes fall faster and are more opaque, which gives a sense of depth. Defaults to `true`. */
    readonly parallax: FlagInput = input(undefined, { transform: booleanAttribute });
    /** Frame-rate cap, with 10% slack. Defaults to 100. */
    readonly fps: OptionInput<"fps"> = input();
    /** Upper limit on `devicePixelRatio`, to protect performance on dense screens. Defaults to 2. */
    readonly maxDpr: OptionInput<"maxDpr"> = input();
    /** What to do when the OS asks for reduced motion. Defaults to `"static"`, one still frame. */
    readonly reducedMotion: OptionInput<"reducedMotion"> = input();
    /** Pause while the tab is hidden or the layer is off-screen. Defaults to `true`. */
    readonly pauseWhenHidden: FlagInput = input(undefined, { transform: booleanAttribute });
    /** Seeds the random generator, so runs are reproducible in tests and screenshots. */
    readonly seed: OptionInput<"seed"> = input();
    /** Stops the snow while `true` and keeps its last frame on screen. Reduced motion still applies. */
    readonly paused: FlagInput = input(undefined, { transform: booleanAttribute });
    /**
     * Covers the viewport with a fixed layer instead of filling the nearest positioned ancestor. Render it outside
     * ancestors with a `transform` or `filter`, which would make it cover them instead.
     */
    readonly fullscreen: FlagInput = input(undefined, { transform: booleanAttribute });

    constructor() {
        connectSnowfall(
            inject(ElementRef).nativeElement,
            computed(
                () =>
                    ({
                        count: this.count(),
                        density: this.density(),
                        size: this.size(),
                        speed: this.speed(),
                        wind: this.wind(),
                        gust: this.gust(),
                        sway: this.sway(),
                        rotation: this.rotation(),
                        opacity: this.opacity(),
                        color: this.color(),
                        shapes: this.shapes(),
                        ground: this.ground(),
                        pointer: this.pointer(),
                        parallax: this.parallax(),
                        fps: this.fps(),
                        maxDpr: this.maxDpr(),
                        reducedMotion: this.reducedMotion(),
                        pauseWhenHidden: this.pauseWhenHidden(),
                        seed: this.seed(),
                        paused: this.paused(),
                    }) satisfies EveryOption,
            ),
        );
    }
}
