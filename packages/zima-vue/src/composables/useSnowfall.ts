import { createSnow, type Snow } from "@zimaleto/zima";
import { type MaybeRefOrGetter, toValue, watch } from "vue";
import { changedOptions, type NamedValues, type SnowfallOptions, snapshot } from "../options";

/**
 * Runs a snowfall on an element you render, usually your own `<canvas>`, which needs a CSS size. The target is a
 * template ref, a getter or an element. The snowfall starts once the element is there, moves when the target points to
 * another element, and stops when the component unmounts. The options are an object, a ref or a getter; changed ones
 * go to `snow.update()`, so the snowfall is never re-created. Options compare by value, but custom shapes compare by
 * identity, so create them once.
 *
 * @example
 * const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
 * useSnowfall(canvas, () => ({ density: 0.5, paused: isPaused.value }));
 * // <canvas ref="canvas" style="width: 100%; height: 300px" />
 */
export function useSnowfall(
    target: MaybeRefOrGetter<HTMLElement | null | undefined>,
    options: MaybeRefOrGetter<SnowfallOptions> = {},
): void {
    let snow: Snow | undefined;
    let current: NamedValues = {};
    let isPaused: boolean | undefined;

    // Copying the options reads every value in them, so the watcher sees a change anywhere, an array edited in place
    // included. The copies keep the previous values to compare with, and keep the core off the caller's arrays. It's
    // the first watcher, so when the options and the target change together, the new snowfall gets the new options.
    watch(
        () => snapshot(toValue(options)),
        function syncOptions({ paused, ...snowOptions }) {
            const changes = changedOptions(current, snowOptions);
            current = snowOptions;
            isPaused = paused;

            if (changes) {
                snow?.update(changes);
            }

            if (paused) {
                snow?.stop();
            } else {
                snow?.start();
            }
        },
        { immediate: true, flush: "post" },
    );

    // Post flush: the element is in the DOM by then. The cleanup runs before the next element and on unmount.
    watch(
        () => toValue(target),
        function createSnowForTarget(element, _previous, onCleanup) {
            if (!element) {
                return;
            }

            const created = createSnow(element, current);
            snow = created;

            if (isPaused) {
                created.stop();
            }

            onCleanup(() => {
                created.destroy();
                snow = undefined;
            });
        },
        { immediate: true, flush: "post" },
    );
}
