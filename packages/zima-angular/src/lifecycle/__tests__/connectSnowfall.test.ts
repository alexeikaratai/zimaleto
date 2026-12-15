import {
    Component,
    ElementRef,
    InjectionToken,
    inject,
    NgZone,
    type Signal,
    signal,
    type WritableSignal,
} from "@angular/core";
import { type ComponentFixture, TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";
import { blankShape, core, liveSnow } from "../../__tests__/support/snowMock";
import type { SnowfallOptions } from "../../options";
import { connectSnowfall } from "../connectSnowfall";

vi.mock("@zimaleto/zima", async () => {
    const { core: mockedCore } = await import("../../__tests__/support/snowMock");

    return { createSnow: mockedCore.createSnow };
});

const OPTIONS = new InjectionToken<Signal<SnowfallOptions>>("options");

@Component({ selector: "zima-test-host", template: "" })
class Host {
    constructor() {
        connectSnowfall(inject(ElementRef).nativeElement, inject(OPTIONS));
    }
}

afterEach(() => {
    core.instances.length = 0;
});

function createHost(options: WritableSignal<SnowfallOptions>): ComponentFixture<Host> {
    TestBed.configureTestingModule({ providers: [{ provide: OPTIONS, useValue: options }] });

    return TestBed.createComponent(Host);
}

// createSnow(), and update(), start() and stop() on every snowfall since the last reset.
function countCoreCalls(): number {
    return core.instances.reduce(
        (sum, snow) => sum + snow.update.mock.calls.length + snow.start.mock.calls.length + snow.stop.mock.calls.length,
        core.instances.length,
    );
}

// The snowfall starts after the first render, which whenStable() waits for along with the effects.
async function renderHost(options: WritableSignal<SnowfallOptions>): Promise<ComponentFixture<Host>> {
    const fixture = createHost(options);
    await fixture.whenStable();

    return fixture;
}

describe("connectSnowfall", () => {
    test("snows on the host element after the first render", async () => {
        const fixture = await renderHost(signal({ count: 3 }));

        expect(core.instances[0]?.target).toBe(fixture.nativeElement);
    });

    test("doesn't snow before the first render", () => {
        createHost(signal({ count: 3 }));

        expect(core.instances).toHaveLength(0);
    });

    test("starts with the options as they are at the first render", async () => {
        const options = signal<SnowfallOptions>({ count: 3 });
        const fixture = createHost(options);
        options.set({ count: 5, wind: 10 });

        await fixture.whenStable();

        expect(core.instances[0]?.options).toStrictEqual({ count: 5, wind: 10 });
    });

    test("keeps paused out of the core's options", async () => {
        await renderHost(signal({ count: 3, paused: false }));

        expect(core.instances[0]?.options).toStrictEqual({ count: 3 });
    });

    test("gives the core a copy, so the caller's arrays stay out of it", async () => {
        const color = ["#fff", "#def"];

        await renderHost(signal({ color }));

        expect(core.instances[0]?.options.color).not.toBe(color);
    });

    test("sends only the changed options to the running snowfall", async () => {
        const options = signal<SnowfallOptions>({ count: 3, wind: 5 });
        const fixture = await renderHost(options);

        options.set({ count: 3, wind: -5 });
        await fixture.whenStable();

        expect(liveSnow()?.update.mock.calls).toStrictEqual([[{ wind: -5 }]]);
    });

    test("sends undefined for an option that's gone, so the core restores its default", async () => {
        const options = signal<SnowfallOptions>({ count: 3, wind: 5 });
        const fixture = await renderHost(options);

        options.set({ count: 3 });
        await fixture.whenStable();

        expect(liveSnow()?.update.mock.calls).toStrictEqual([[{ wind: undefined }]]);
    });

    test("doesn't update for new but equal arrays", async () => {
        const options = signal<SnowfallOptions>({ shapes: [blankShape], size: [2, 4] });
        const fixture = await renderHost(options);

        options.set({ shapes: [blankShape], size: [2, 4] });
        await fixture.whenStable();

        expect(liveSnow()?.update).not.toHaveBeenCalled();
    });

    test("sees an array edited in place once it's passed again", async () => {
        const color = ["#fff"];
        const options = signal<SnowfallOptions>({ color });
        const fixture = await renderHost(options);

        color.push("#def");
        options.set({ color });
        await fixture.whenStable();

        expect(liveSnow()?.update.mock.calls).toStrictEqual([[{ color: ["#fff", "#def"] }]]);
    });

    test("stops a snowfall that starts paused", async () => {
        await renderHost(signal({ paused: true }));

        expect(liveSnow()?.isRunning).toBe(false);
    });

    test("stops and resumes with paused", async () => {
        const options = signal<SnowfallOptions>({});
        const fixture = await renderHost(options);

        options.set({ paused: true });
        await fixture.whenStable();
        const isRunningWhilePaused = liveSnow()?.isRunning;
        options.set({ paused: false });
        await fixture.whenStable();

        expect({ isRunningWhilePaused, isRunningAfter: liveSnow()?.isRunning }).toStrictEqual({
            isRunningWhilePaused: false,
            isRunningAfter: true,
        });
    });

    test("destroys the snowfall with the host", async () => {
        const fixture = await renderHost(signal({}));

        fixture.destroy();

        expect(core.instances[0]?.isDestroyed).toBe(true);
    });

    test("does nothing when the host goes before its first render", () => {
        const fixture = createHost(signal({}));

        fixture.destroy();

        expect(core.instances).toHaveLength(0);
    });

    test("calls the core outside Angular's zone", async () => {
        const options = signal<SnowfallOptions>({ count: 3 });
        TestBed.configureTestingModule({ providers: [{ provide: OPTIONS, useValue: options }] });
        let callsOutside = 0;
        let depth = 0;
        // Angular runs render hooks outside its zone too, so only the outermost call counts.
        vi.spyOn(TestBed.inject(NgZone), "runOutsideAngular").mockImplementation((callback) => {
            const callsBefore = countCoreCalls();
            depth += 1;
            const result = callback();
            depth -= 1;

            if (depth === 0) {
                callsOutside += countCoreCalls() - callsBefore;
            }

            return result;
        });
        const fixture = TestBed.createComponent(Host);
        await fixture.whenStable();

        options.set({ count: 4, paused: true });
        await fixture.whenStable();

        expect({ calls: countCoreCalls(), callsOutside }).toStrictEqual({ calls: 3, callsOutside: 3 });
    });
});
