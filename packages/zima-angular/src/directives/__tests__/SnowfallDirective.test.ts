import { Component, signal, type Type } from "@angular/core";
import { type ComponentFixture, TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";
import { core, liveSnow } from "../../__tests__/support/snowMock";
import type { SnowfallOptions } from "../../options";
import { SnowfallDirective } from "../SnowfallDirective";

vi.mock("@zimaleto/zima", async () => {
    const { core: mockedCore } = await import("../../__tests__/support/snowMock");

    return { createSnow: mockedCore.createSnow };
});

@Component({
    selector: "zima-test-canvas",
    imports: [SnowfallDirective],
    template: '<canvas [zimaSnowfall]="options()"></canvas>',
})
class CanvasHost {
    readonly options = signal<SnowfallOptions>({ density: 0.5 });
}

@Component({ selector: "zima-test-bare", imports: [SnowfallDirective], template: "<div zimaSnowfall></div>" })
class BareHost {}

afterEach(() => {
    core.instances.length = 0;
});

// The snowfall starts after the first render, which whenStable() waits for along with the effects.
async function render<Host>(host: Type<Host>): Promise<ComponentFixture<Host>> {
    const fixture = TestBed.createComponent(host);
    await fixture.whenStable();

    return fixture;
}

describe("zimaSnowfall", () => {
    test("snows on the element it's on", async () => {
        const fixture = await render(CanvasHost);

        expect(core.instances[0]?.target).toBe(fixture.nativeElement.querySelector("canvas"));
    });

    test("passes its options to the core", async () => {
        await render(CanvasHost);

        expect(core.instances[0]?.options).toStrictEqual({ density: 0.5 });
    });

    test("uses the defaults as a bare attribute", async () => {
        await render(BareHost);

        expect(core.instances[0]?.options).toStrictEqual({});
    });

    test("stops while the options say paused", async () => {
        const fixture = await render(CanvasHost);

        fixture.componentInstance.options.set({ density: 0.5, paused: true });
        await fixture.whenStable();

        expect(liveSnow()?.isRunning).toBe(false);
    });

    test("sends changed options to the running snowfall", async () => {
        const fixture = await render(CanvasHost);

        fixture.componentInstance.options.set({ density: 0.8 });
        await fixture.whenStable();

        expect(liveSnow()?.update.mock.calls).toStrictEqual([[{ density: 0.8 }]]);
    });
});
