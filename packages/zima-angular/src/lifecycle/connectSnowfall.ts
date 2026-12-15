import { afterNextRender, DestroyRef, effect, inject, NgZone, type Signal } from "@angular/core";
import { createSnow, type Snow } from "@zimaleto/zima";
import { changedOptions, type NamedValues, type SnowfallOptions, snapshot } from "../options";

/**
 * Runs a snowfall on `element` for the component or directive whose constructor calls it. The snowfall starts after
 * the first render, so never on the server; changed options go to `snow.update()` and `paused` to `stop()` or
 * `start()`; and the snowfall goes when the host is destroyed.
 */
export function connectSnowfall(element: HTMLElement, options: Signal<SnowfallOptions>): void {
    const zone = inject(NgZone);
    let snow: Snow | undefined;
    let current: NamedValues = {};
    let isPaused: boolean | undefined;

    // The core keeps a frame loop and observers, so every call runs outside Angular's zone: with zone.js, change
    // detection would otherwise run on every frame. The copies keep the previous values to compare with, so an array
    // edited in place and passed again still counts as changed.
    effect(function syncOptions() {
        const { paused, ...snowOptions } = snapshot(options());
        const changes = changedOptions(current, snowOptions);
        current = snowOptions;
        isPaused = paused;

        zone.runOutsideAngular(() => {
            if (changes) {
                snow?.update(changes);
            }

            if (paused) {
                snow?.stop();
            } else {
                snow?.start();
            }
        });
    });

    // The first sync runs before this, so the snowfall starts with the latest options.
    afterNextRender(function startSnow() {
        snow = zone.runOutsideAngular(() => {
            const created = createSnow(element, current);

            if (isPaused) {
                created.stop();
            }

            return created;
        });
    });

    inject(DestroyRef).onDestroy(function stopSnow() {
        snow?.destroy();
    });
}
