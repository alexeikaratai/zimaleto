import { computed, Directive, ElementRef, type InputSignal, inject, input } from "@angular/core";
import { connectSnowfall } from "../lifecycle";
import type { SnowfallOptions } from "../options";

/**
 * Runs a snowfall on the element it's on, usually a `<canvas>` of your own, which needs a CSS size; on any other
 * element the core adds a canvas that fills it. Changed options go to the running snowfall. They compare by value, but
 * custom shapes compare by identity, so create them once.
 *
 * @example
 * <canvas [zimaSnowfall]="{ density: 0.5, paused: isPaused() }" style="width: 100%; height: 300px"></canvas>
 */
@Directive({ selector: "[zimaSnowfall]" })
export class SnowfallDirective {
    /** The snowfall's options, `paused` included. A bare `zimaSnowfall` attribute uses the defaults. */
    readonly zimaSnowfall: InputSignal<SnowfallOptions | ""> = input<SnowfallOptions | "">("");

    constructor() {
        connectSnowfall(
            inject(ElementRef).nativeElement,
            computed(() => this.zimaSnowfall() || {}),
        );
    }
}
