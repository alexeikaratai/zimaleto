import { Component } from "@angular/core";
import { crystals, drift, image, scatter, text } from "@zimaleto/zima";
import { describe, expect, test } from "vitest";
import { renderOnServer } from "../../__tests__/support/renderOnServer";
import { Snowfall } from "../Snowfall";

@Component({
    selector: "zima-test-app",
    imports: [Snowfall],
    template: '<zima-snowfall class="snow" [count]="10" />',
})
class App {}

@Component({
    selector: "zima-test-app",
    imports: [Snowfall],
    template: '<zima-snowfall [shapes]="shapes" [ground]="ground" [pointer]="pointer" />',
})
class ServerMadeShapesApp {
    readonly shapes = [text("❄"), image("/snowflake.png"), ...crystals(3)];
    readonly ground = drift();
    readonly pointer = scatter();
}

describe("<zima-snowfall> on the server", () => {
    test("renders the empty layer with the real core and no DOM", async () => {
        const html = await renderOnServer(App, "zima-test-app", "zima-snowfall");

        expect(html).toBe(
            '<zima-snowfall aria-hidden="true" class="snow" style="display: block; inset: 0; pointer-events: none; position: absolute;"></zima-snowfall>',
        );
    });

    test("takes shapes, a drift and a scatter made on the server", async () => {
        const html = await renderOnServer(ServerMadeShapesApp, "zima-test-app", "zima-snowfall");

        expect(html).toMatch(/^<zima-snowfall /);
    });
});
