import { Component } from "@angular/core";
import { describe, expect, test } from "vitest";
import { renderOnServer } from "../../__tests__/support/renderOnServer";
import { SnowfallDirective } from "../SnowfallDirective";

@Component({
    selector: "zima-test-app",
    imports: [SnowfallDirective],
    template: '<canvas [zimaSnowfall]="{ density: 0.5 }"></canvas>',
})
class App {}

describe("zimaSnowfall on the server", () => {
    test("leaves the element as it is, with the real core and no DOM", async () => {
        const html = await renderOnServer(App, "zima-test-app", "canvas");

        expect(html).toBe("<canvas></canvas>");
    });
});
