import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { SliderTrack } from "../SliderTrack";

afterEach(cleanup);

describe("<SliderTrack>", () => {
    test("fills the track between its two points", () => {
        const { container } = render(
            <SliderTrack
                low={0.25}
                high={0.75}
            />,
        );
        const fill = container.querySelector<HTMLElement>(".slider-fill");

        expect([fill?.style.getPropertyValue("--low"), fill?.style.getPropertyValue("--high")]).toStrictEqual([
            "0.25",
            "0.75",
        ]);
    });

    test("stays out of the accessibility tree", () => {
        const { container } = render(
            <SliderTrack
                low={0}
                high={1}
            />,
        );

        expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    });
});
