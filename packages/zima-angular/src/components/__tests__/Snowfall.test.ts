import { Component, signal, type Type } from "@angular/core";
import { type ComponentFixture, TestBed } from "@angular/core/testing";
import type { Ground, Pointer } from "@zimaleto/zima";
import { afterEach, describe, expect, test, vi } from "vitest";
import { blankShape, core, liveSnow } from "../../__tests__/support/snowMock";
import { Snowfall } from "../Snowfall";

vi.mock("@zimaleto/zima", async () => {
    const { core: mockedCore } = await import("../../__tests__/support/snowMock");

    return { createSnow: mockedCore.createSnow };
});

// With the core mocked, only the identity of the ground and the pointer matters.
const GROUND: Ground = { start: vi.fn<Ground["start"]>() };
const POINTER: Pointer = { start: vi.fn<Pointer["start"]>() };

@Component({ selector: "zima-test-plain", imports: [Snowfall], template: "<zima-snowfall />" })
class PlainHost {}

@Component({
    selector: "zima-test-bound",
    imports: [Snowfall],
    template: '<zima-snowfall [fullscreen]="isFullscreen()" [paused]="isPaused()" [wind]="wind()" />',
})
class BoundHost {
    readonly isFullscreen = signal<boolean | undefined>(undefined);
    readonly isPaused = signal<boolean | undefined>(undefined);
    readonly wind = signal<number | undefined>(undefined);
}

@Component({
    selector: "zima-test-flags",
    imports: [Snowfall],
    template: '<zima-snowfall fullscreen parallax pauseWhenHidden="false" />',
})
class FlagsHost {}

@Component({
    selector: "zima-test-styled",
    imports: [Snowfall],
    template: '<zima-snowfall fullscreen class="snow" style="z-index: 1" />',
})
class StyledHost {}

@Component({
    selector: "zima-test-every",
    imports: [Snowfall],
    template: `
        <zima-snowfall
            [count]="10"
            [density]="0.5"
            [size]="[1, 2]"
            [speed]="[3, 4]"
            [wind]="5"
            [gust]="6"
            [sway]="[7, 8]"
            [rotation]="0"
            [opacity]="[0.5, 1]"
            [color]="['#fff', '#def']"
            [shapes]="shapes"
            [ground]="ground"
            [pointer]="pointer"
            [parallax]="false"
            [fps]="30"
            [maxDpr]="1"
            reducedMotion="reduce"
            [pauseWhenHidden]="false"
            [seed]="42"
            [paused]="true"
        />
    `,
})
class EveryInputHost {
    readonly shapes = [blankShape];
    readonly ground = GROUND;
    readonly pointer = POINTER;
}

afterEach(() => {
    core.instances.length = 0;
});

// The snowfall starts after the first render, which whenStable() waits for along with the effects.
async function render<Host>(host: Type<Host>): Promise<ComponentFixture<Host>> {
    const fixture = TestBed.createComponent(host);
    await fixture.whenStable();

    return fixture;
}

function layerOf(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement.querySelector("zima-snowfall");
}

function layoutOf(fixture: ComponentFixture<unknown>): Record<string, string> {
    const { display, inset, pointerEvents, position, zIndex } = layerOf(fixture).style;

    return { display, inset, pointerEvents, position, zIndex };
}

describe("<zima-snowfall>", () => {
    test("is a layer that fills the nearest positioned ancestor and lets clicks through", async () => {
        const fixture = await render(PlainHost);

        expect(layoutOf(fixture)).toStrictEqual({
            display: "block",
            inset: "0",
            pointerEvents: "none",
            position: "absolute",
            zIndex: "",
        });
    });

    test("is hidden from assistive technology", async () => {
        const fixture = await render(PlainHost);

        expect(layerOf(fixture).getAttribute("aria-hidden")).toBe("true");
    });

    test("snows inside the layer", async () => {
        const fixture = await render(PlainHost);

        expect(core.instances[0]?.target).toBe(layerOf(fixture));
    });

    test("covers the viewport above the page with a bare fullscreen attribute", async () => {
        const fixture = await render(FlagsHost);

        expect(layoutOf(fixture)).toMatchObject({ position: "fixed", zIndex: "9999" });
    });

    test("goes back to filling its ancestor when fullscreen turns off", async () => {
        const fixture = await render(BoundHost);
        fixture.componentInstance.isFullscreen.set(true);
        await fixture.whenStable();

        fixture.componentInstance.isFullscreen.set(false);
        await fixture.whenStable();

        expect(layoutOf(fixture)).toMatchObject({ position: "absolute", zIndex: "" });
    });

    test("keeps its own class and style, which win over the layout", async () => {
        const fixture = await render(StyledHost);

        expect({ className: layerOf(fixture).className, zIndex: layerOf(fixture).style.zIndex }).toStrictEqual({
            className: "snow",
            zIndex: "1",
        });
    });

    test("passes every input to the core, paused aside", async () => {
        await render(EveryInputHost);

        expect(core.instances[0]?.options).toStrictEqual({
            count: 10,
            density: 0.5,
            size: [1, 2],
            speed: [3, 4],
            wind: 5,
            gust: 6,
            sway: [7, 8],
            rotation: 0,
            opacity: [0.5, 1],
            color: ["#fff", "#def"],
            shapes: [blankShape],
            ground: GROUND,
            pointer: POINTER,
            parallax: false,
            fps: 30,
            maxDpr: 1,
            reducedMotion: "reduce",
            pauseWhenHidden: false,
            seed: 42,
        });
    });

    test("leaves out what isn't set, so the core's defaults apply", async () => {
        await render(PlainHost);

        const setOptions = Object.entries(core.instances[0]?.options ?? {}).filter(([, value]) => value !== undefined);

        expect(setOptions).toStrictEqual([]);
    });

    test("reads a bare flag as true and a flag set to the string false as false", async () => {
        await render(FlagsHost);

        const { parallax, pauseWhenHidden } = core.instances[0]?.options ?? {};

        expect({ parallax, pauseWhenHidden }).toStrictEqual({ parallax: true, pauseWhenHidden: false });
    });

    test("stops while paused", async () => {
        const fixture = await render(BoundHost);

        fixture.componentInstance.isPaused.set(true);
        await fixture.whenStable();

        expect(liveSnow()?.isRunning).toBe(false);
    });

    test("sends a changed input to the running snowfall", async () => {
        const fixture = await render(BoundHost);

        fixture.componentInstance.wind.set(-20);
        await fixture.whenStable();

        expect(liveSnow()?.update.mock.calls).toStrictEqual([[{ wind: -20 }]]);
    });
});
