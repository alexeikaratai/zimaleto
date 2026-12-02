import { type DefineSetupFnComponent, defineComponent, h, shallowRef } from "vue";
import { useSnowfall } from "../composables";
import type { SnowfallOptions } from "../options";
import { FILL_LAYOUT, FULLSCREEN_Z_INDEX, SNOWFALL_PROPS } from "./constants";

/** Props for `<Snowfall>`: every core option, `paused` and `fullscreen`. Other attributes go to the `<canvas>`. */
export type SnowfallProps = SnowfallOptions & {
    /**
     * Covers the viewport with a fixed canvas instead of filling the parent. Render it outside ancestors with a
     * `transform` or `filter`, which would make it cover them instead.
     */
    fullscreen?: boolean | undefined;
};

/**
 * A canvas with snow falling in it. By default it fills its parent, which needs a `position`
 * other than `static`; `fullscreen` covers the viewport instead. Clicks pass through either way.
 * Options compare by value, but custom shapes compare by identity, so create them once.
 *
 * @example
 * <Snowfall fullscreen :count="200" :wind="15" :shapes="[crystal]" :paused="isPaused" />
 */
export const Snowfall: DefineSetupFnComponent<SnowfallProps> = defineComponent(
    (props: SnowfallProps) => {
        const canvas = shallowRef<HTMLCanvasElement | null>(null);

        useSnowfall(canvas, () => {
            const { fullscreen, ...options } = props;

            return options;
        });

        return () =>
            h("canvas", {
                ref: canvas,
                "aria-hidden": "true",
                style: {
                    position: props.fullscreen ? "fixed" : "absolute",
                    zIndex: props.fullscreen ? FULLSCREEN_Z_INDEX : undefined,
                    ...FILL_LAYOUT,
                },
            });
    },
    // biome-ignore lint/style/useVueMultiWordComponentNames: the React wrapper's name; no HTML element has it
    { name: "Snowfall", props: SNOWFALL_PROPS },
);
