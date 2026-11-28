import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { PanelSection } from "../PanelSection";

afterEach(cleanup);

function renderSection(isInitiallyOpen?: boolean): HTMLDetailsElement | null {
    const { container } = render(
        <PanelSection
            title="Motion"
            {...(isInitiallyOpen === undefined ? {} : { isInitiallyOpen })}
        >
            <p>Controls</p>
        </PanelSection>,
    );

    return container.querySelector("details");
}

describe("<PanelSection>", () => {
    test("names its controls with a heading", () => {
        renderSection();

        expect(screen.getByRole("heading", { name: "Motion" })).toBeTruthy();
    });

    test("starts open", () => {
        const section = renderSection();

        expect(section?.open).toBe(true);
    });

    test("starts folded when asked to", () => {
        const section = renderSection(false);

        expect(section?.open).toBe(false);
    });

    test("folds away under its title", () => {
        const section = renderSection(true);

        fireEvent.click(screen.getByText("Motion"));

        expect(section?.open).toBe(false);
    });

    test("unfolds again under its title", () => {
        const section = renderSection(false);

        fireEvent.click(screen.getByText("Motion"));

        expect(section?.open).toBe(true);
    });
});
