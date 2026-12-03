import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, reactive, ref } from "vue";
import { blankShape, core } from "../../__tests__/support/snowMock";
import { Snowfall, type SnowfallProps } from "../Snowfall";

vi.mock("@zimaleto/zima", async () => {
    const { core: mockedCore } = await import("../../__tests__/support/snowMock");

    return { createSnow: mockedCore.createSnow };
});

afterEach(() => {
    core.instances.length = 0;
});

// The snowfall starts once the canvas is in its ref, which Vue sets after the render.
async function mountSnowfall(
    props: SnowfallProps = {},
    attrs: Record<string, unknown> = {},
): Promise<VueWrapper<InstanceType<typeof Snowfall>>> {
    const wrapper = mount(Snowfall, { props, attrs });
    await flushPromises();

    return wrapper;
}

describe("<Snowfall> lifecycle", () => {
    test("creates one snowfall on mount", async () => {
        await mountSnowfall();

        expect(core.instances).toHaveLength(1);
    });

    test("destroys its snowfall on unmount", async () => {
        const wrapper = await mountSnowfall();

        wrapper.unmount();

        expect(core.instances[0]?.isDestroyed).toBe(true);
    });

    test("snows on its own canvas", async () => {
        const wrapper = await mountSnowfall();

        expect(core.instances[0]?.target).toBe(wrapper.element);
    });

    test("passes the snow options from its props to the core, without fullscreen or paused", async () => {
        await mountSnowfall({ count: 5, wind: 3, fullscreen: true, paused: false });

        expect(core.instances[0]?.options).toEqual({ count: 5, wind: 3 });
    });

    test("starts the snow paused when paused is set", async () => {
        await mountSnowfall({ paused: true });

        expect(core.instances[0]?.isRunning).toBe(false);
    });
});

describe("<Snowfall> props in a template", () => {
    test("reads a bare boolean attribute as true", async () => {
        const wrapper = await mountSnowfall({}, { fullscreen: "" });

        expect(wrapper.element.style.position).toBe("fixed");
    });

    test("leaves an absent boolean option undefined, so the core's default applies", async () => {
        await mountSnowfall();

        expect(core.instances[0]?.options.parallax).toBeUndefined();
    });

    test("accepts kebab-case option names", async () => {
        await mountSnowfall({}, { "pause-when-hidden": false, "max-dpr": 1 });

        expect(core.instances[0]?.options).toEqual({ pauseWhenHidden: false, maxDpr: 1 });
    });
});

describe("<Snowfall> prop changes", () => {
    test("sends changed props to update() instead of re-creating the snowfall", async () => {
        const wrapper = await mountSnowfall({ count: 5, wind: 3 });

        await wrapper.setProps({ count: 5, wind: 10 });

        expect(core.instances).toHaveLength(1);
        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: 10 });
    });

    test("doesn't call update() for new but equal arrays and weighted shapes", async () => {
        const wrapper = await mountSnowfall({ color: ["#fff"], shapes: [{ shape: blankShape, weight: 2 }] });

        await wrapper.setProps({ color: ["#fff"], shapes: [{ shape: blankShape, weight: 2 }], wind: 1 });

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: 1 });
    });

    test("sends a removed prop as undefined, so the core restores its default", async () => {
        const wrapper = await mountSnowfall({ count: 5, wind: 3 });

        await wrapper.setProps({ count: 5, wind: undefined });

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: undefined });
    });

    test("pauses its snowfall when paused is set", async () => {
        const wrapper = await mountSnowfall();

        await wrapper.setProps({ paused: true });

        expect(core.instances[0]?.isRunning).toBe(false);
    });

    test("resumes the same snowfall when paused is cleared", async () => {
        const wrapper = await mountSnowfall({ paused: true });

        await wrapper.setProps({ paused: false });

        expect(core.instances).toHaveLength(1);
        expect(core.instances[0]?.isRunning).toBe(true);
    });

    test("doesn't call update() when only paused or fullscreen changes", async () => {
        const wrapper = await mountSnowfall({ wind: 3 });

        await wrapper.setProps({ wind: 3, paused: true, fullscreen: true });

        expect(core.instances[0]?.update).not.toHaveBeenCalled();
    });

    test("follows props a parent changes", async () => {
        const wind = ref(3);
        mount(defineComponent(() => () => h(Snowfall, { wind: wind.value })));
        await flushPromises();

        wind.value = 10;
        await nextTick();

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ wind: 10 });
    });
});

describe("<Snowfall> nested changes", () => {
    test("follows a change inside an array prop", async () => {
        const state = reactive({ size: [2, 5] as [number, number] });
        mount(defineComponent(() => () => h(Snowfall, { size: state.size })));
        await flushPromises();

        state.size[1] = 8;
        await nextTick();

        expect(core.instances[0]?.update).toHaveBeenCalledExactlyOnceWith({ size: [2, 8] });
    });
});

describe("<Snowfall> canvas", () => {
    test("fills its parent by default", async () => {
        const wrapper = await mountSnowfall();

        expect(wrapper.element.style.cssText).toBe(
            "position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",
        );
    });

    test("covers the viewport when fullscreen", async () => {
        const wrapper = await mountSnowfall({ fullscreen: true });

        expect(wrapper.element.style.position).toBe("fixed");
        expect(wrapper.element.style.zIndex).toBe("9999");
    });

    test("lets style override the layout", async () => {
        const wrapper = await mountSnowfall({ fullscreen: true }, { style: { zIndex: 5, opacity: 0.5 } });

        expect(wrapper.element.style.zIndex).toBe("5");
        expect(wrapper.element.style.opacity).toBe("0.5");
    });

    test("hides the canvas from assistive technology", async () => {
        const wrapper = await mountSnowfall();

        expect(wrapper.attributes("aria-hidden")).toBe("true");
    });

    test("lets aria-hidden be turned off", async () => {
        const wrapper = await mountSnowfall({}, { "aria-hidden": "false" });

        expect(wrapper.attributes("aria-hidden")).toBe("false");
    });

    test("passes class and other canvas attributes through", async () => {
        const wrapper = await mountSnowfall({}, { class: "snow", "data-testid": "snowfall" });

        expect(wrapper.classes()).toStrictEqual(["snow"]);
        expect(wrapper.attributes("data-testid")).toBe("snowfall");
    });

    test("keeps snow options off the canvas element", async () => {
        const wrapper = await mountSnowfall({ count: 5, color: "#fff", fullscreen: true, paused: true });

        expect(Object.keys(wrapper.attributes()).sort()).toStrictEqual(["aria-hidden", "style"]);
    });

    test("exposes the canvas as the component's element", async () => {
        const wrapper = await mountSnowfall();

        expect(wrapper.vm.$el).toBeInstanceOf(HTMLCanvasElement);
    });
});
