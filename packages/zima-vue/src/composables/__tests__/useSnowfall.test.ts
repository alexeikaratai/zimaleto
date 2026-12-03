import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
    type Component,
    defineComponent,
    h,
    type MaybeRefOrGetter,
    nextTick,
    type Ref,
    reactive,
    ref,
    shallowRef,
} from "vue";
import { core, liveSnow } from "../../__tests__/support/snowMock";
import type { SnowfallOptions } from "../../options";
import { useSnowfall } from "../useSnowfall";

vi.mock("@zimaleto/zima", async () => {
    const { core: mockedCore } = await import("../../__tests__/support/snowMock");

    return { createSnow: mockedCore.createSnow };
});

afterEach(() => {
    core.instances.length = 0;
});

// The snowfall starts once the element is in its ref, which Vue sets after the render.
async function mountAndSettle(component: Component): Promise<VueWrapper> {
    const wrapper = mount(component);
    await flushPromises();

    return wrapper;
}

function mountOwnCanvas(options?: MaybeRefOrGetter<SnowfallOptions>): Promise<VueWrapper> {
    return mountAndSettle(
        defineComponent(() => {
            const canvas = shallowRef<HTMLCanvasElement | null>(null);
            useSnowfall(canvas, options);

            return () => h("canvas", { ref: canvas });
        }),
    );
}

describe("useSnowfall", () => {
    test("snows on the canvas the ref points to", async () => {
        const wrapper = await mountOwnCanvas({ count: 3 });

        expect(core.instances[0]?.target).toBe(wrapper.element);
    });

    test("passes its options to the core", async () => {
        await mountOwnCanvas({ count: 3, wind: 5 });

        expect(core.instances[0]?.options).toStrictEqual({ count: 3, wind: 5 });
    });

    test("works without options", async () => {
        await mountOwnCanvas();

        expect(core.instances[0]?.options).toStrictEqual({});
    });

    test("does nothing while the ref is empty", async () => {
        await mountAndSettle(
            defineComponent(() => {
                useSnowfall(shallowRef(null));

                return () => null;
            }),
        );

        expect(core.instances).toHaveLength(0);
    });

    test("takes an element as it is", async () => {
        const element = document.createElement("div");

        await mountAndSettle(
            defineComponent(() => {
                useSnowfall(element);

                return () => null;
            }),
        );

        expect(core.instances[0]?.target).toBe(element);
    });

    test("starts the snow paused when paused is set", async () => {
        await mountOwnCanvas({ paused: true });

        expect(core.instances[0]?.isRunning).toBe(false);
    });

    test("destroys the snowfall on unmount", async () => {
        const wrapper = await mountOwnCanvas();

        wrapper.unmount();

        expect(core.instances[0]?.isDestroyed).toBe(true);
    });
});

describe("useSnowfall options", () => {
    test("follows a getter", async () => {
        const wind = ref(3);
        await mountOwnCanvas(() => ({ wind: wind.value }));

        wind.value = 10;
        await nextTick();

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: 10 });
    });

    test("follows a ref", async () => {
        const options = ref<SnowfallOptions>({ wind: 3 });
        await mountOwnCanvas(options);

        options.value = { wind: 10 };
        await nextTick();

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: 10 });
    });

    test("follows a change inside a reactive object", async () => {
        const options = reactive<SnowfallOptions>({ wind: 3 });
        await mountOwnCanvas(options);

        options.wind = 10;
        await nextTick();

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: 10 });
    });

    test("follows a change inside an array of a reactive object", async () => {
        const options = reactive({ size: [2, 5] as [number, number] });
        await mountOwnCanvas(options);

        options.size[1] = 8;
        await nextTick();

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ size: [2, 8] });
    });

    test("gives the core a copy that later changes to the options don't reach", async () => {
        const options = reactive({ color: ["#fff"] });
        await mountOwnCanvas(options);

        options.color.push("#9cf");
        await nextTick();

        expect(core.instances[0]?.options).toStrictEqual({ color: ["#fff"] });
    });

    test("doesn't call update() when only paused changes", async () => {
        const options = reactive<SnowfallOptions>({ wind: 3 });
        await mountOwnCanvas(options);

        options.paused = true;
        await nextTick();

        expect(core.instances[0]?.update).not.toHaveBeenCalled();
        expect(core.instances[0]?.isRunning).toBe(false);
    });

    test("resumes the snow when paused is cleared", async () => {
        const options = reactive<SnowfallOptions>({ paused: true });
        await mountOwnCanvas(options);

        options.paused = false;
        await nextTick();

        expect(core.instances[0]?.isRunning).toBe(true);
    });
});

describe("useSnowfall target changes", () => {
    // Paused snow on one of two canvases, picked by a ref, as when a layout swaps the element the snow belongs to.
    function mountTwoCanvases(isOnSecond: Ref<boolean>): Promise<VueWrapper> {
        return mountAndSettle(
            defineComponent(() => {
                const first = shallowRef<HTMLCanvasElement | null>(null);
                const second = shallowRef<HTMLCanvasElement | null>(null);
                useSnowfall(() => (isOnSecond.value ? second.value : first.value), { paused: true });

                return () => [h("canvas", { ref: first }), h("canvas", { ref: second })];
            }),
        );
    }

    test("moves the snow to the new element", async () => {
        const isOnSecond = ref(false);
        const wrapper = await mountTwoCanvases(isOnSecond);

        isOnSecond.value = true;
        await nextTick();

        expect(core.instances[0]?.isDestroyed).toBe(true);
        expect(liveSnow()?.target).toBe(wrapper.findAll("canvas")[1]?.element);
    });

    test("keeps the snow paused when it moves to another element", async () => {
        const isOnSecond = ref(false);
        await mountTwoCanvases(isOnSecond);

        isOnSecond.value = true;
        await nextTick();

        expect(liveSnow()?.isRunning).toBe(false);
    });

    test("gives the new element the options that changed with it", async () => {
        const isOnSecond = ref(false);
        await mountAndSettle(
            defineComponent(() => {
                const first = shallowRef<HTMLCanvasElement | null>(null);
                const second = shallowRef<HTMLCanvasElement | null>(null);
                useSnowfall(
                    () => (isOnSecond.value ? second.value : first.value),
                    () => ({ wind: isOnSecond.value ? 10 : 3 }),
                );

                return () => [h("canvas", { ref: first }), h("canvas", { ref: second })];
            }),
        );

        isOnSecond.value = true;
        await nextTick();

        expect([liveSnow()?.options, liveSnow()?.update.mock.calls]).toStrictEqual([{ wind: 10 }, []]);
    });

    test("stops the snow when the element goes away", async () => {
        const isShown = ref(true);
        await mountAndSettle(
            defineComponent(() => {
                const canvas = shallowRef<HTMLCanvasElement | null>(null);
                useSnowfall(canvas);

                return () => (isShown.value ? h("canvas", { ref: canvas }) : null);
            }),
        );

        isShown.value = false;
        await nextTick();

        expect(core.instances[0]?.isDestroyed).toBe(true);
    });
});
