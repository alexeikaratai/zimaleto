// @vitest-environment node

import { crystals, drift, image, scatter, text } from "@zimaleto/zima";
import { describe, expect, test } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Snowfall } from "../Snowfall";

describe("<Snowfall> on the server", () => {
    test("renders a hidden, full-size canvas with the real core and no DOM", async () => {
        const app = createSSRApp({ render: () => h(Snowfall, { count: 10, class: "snow" }) });

        const html = await renderToString(app);

        expect(html).toBe(
            '<canvas aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" class="snow"></canvas>',
        );
    });

    test("takes shapes, a drift and a scatter made on the server", async () => {
        const shapes = [text("❄"), image("/snowflake.png"), ...crystals(3)];
        const app = createSSRApp({ render: () => h(Snowfall, { shapes, ground: drift(), pointer: scatter() }) });

        const html = await renderToString(app);

        expect(html).toMatch(/^<canvas /);
    });
});
