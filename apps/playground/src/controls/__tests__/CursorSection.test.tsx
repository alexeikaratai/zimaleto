import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { INITIAL_OPTIONS } from "../../options";
import { CursorSection } from "../CursorSection";

afterEach(cleanup);

describe("<CursorSection>", () => {
    test("lets the cursor stir the snow", () => {
        const handleOptionsChange = vi.fn();
        render(
            <CursorSection
                options={INITIAL_OPTIONS}
                onOptionsChange={handleOptionsChange}
            />,
        );

        fireEvent.click(screen.getByRole("switch", { name: "Let the cursor stir the snow" }));

        expect(handleOptionsChange).toHaveBeenCalledWith({ isScattering: true });
    });

    test("changes the reach", () => {
        const handleOptionsChange = vi.fn();
        render(
            <CursorSection
                options={INITIAL_OPTIONS}
                onOptionsChange={handleOptionsChange}
            />,
        );

        fireEvent.change(screen.getByRole("slider", { name: "Reach" }), { target: { value: "120" } });

        expect(handleOptionsChange).toHaveBeenCalledWith({ scatterRadius: 120 });
    });
});
