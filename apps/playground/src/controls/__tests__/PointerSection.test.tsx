import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { INITIAL_OPTIONS } from "../../options";
import { PointerSection } from "../PointerSection";

afterEach(cleanup);

describe("<PointerSection>", () => {
    test("lets the cursor stir the snow", () => {
        const handleOptionsChange = vi.fn();
        render(
            <PointerSection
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
            <PointerSection
                options={INITIAL_OPTIONS}
                onOptionsChange={handleOptionsChange}
            />,
        );

        fireEvent.change(screen.getByRole("slider", { name: "Reach" }), { target: { value: "120" } });

        expect(handleOptionsChange).toHaveBeenCalledWith({ scatterRadius: 120 });
    });
});
