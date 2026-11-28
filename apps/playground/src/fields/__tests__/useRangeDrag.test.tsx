import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, type Mock, test, vi } from "vitest";
import { RangeField } from "../RangeField";
import type { RangeValue } from "../types";

type RenderedRange = {
    area: HTMLElement;
    onChange: Mock<(value: RangeValue) => void>;
};

afterEach(cleanup);

/**
 * Renders a 0–100 range on a slider 216 px wide at x = 100, so a thumb 16 px wide travels from x = 108 at 0 to x = 308
 * at 100: the value under the pointer is (x - 108) / 2.
 */
function renderRange(value: RangeValue): RenderedRange {
    const onChange = vi.fn<(value: RangeValue) => void>();
    render(
        <RangeField
            label="Speed"
            value={value}
            min={0}
            max={100}
            step={1}
            onChange={onChange}
        />,
    );
    const area = screen.getByRole("slider", { name: "Speed, minimum" }).parentElement as HTMLElement;
    vi.spyOn(area, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 0, 216, 16));

    return { area, onChange };
}

function xOf(value: number): number {
    return 108 + value * 2;
}

describe("dragging a <RangeField>", () => {
    test("moves the nearer end to the press", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(30) });

        expect(onChange).toHaveBeenCalledWith([30, 60]);
    });

    test("moves the high end to a press above the range", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(80) });

        expect(onChange).toHaveBeenCalledWith([20, 80]);
    });

    test("keeps moving the end the press picked", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(30) });
        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(50) });

        expect(onChange).toHaveBeenLastCalledWith([50, 60]);
    });

    test("stops the dragged end at the other one", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(30) });
        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(90) });

        expect(onChange).toHaveBeenLastCalledWith([60, 60]);
    });

    test("moves the low end when a drag from where both ends meet goes down", () => {
        const { area, onChange } = renderRange([40, 40]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(40) });
        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(35) });

        expect(onChange.mock.calls).toStrictEqual([[[35, 40]]]);
    });

    test("moves the high end when a drag from where both ends meet goes up", () => {
        const { area, onChange } = renderRange([40, 40]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(40) });
        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(45) });

        expect(onChange.mock.calls).toStrictEqual([[[40, 45]]]);
    });

    test("focuses the end it moves, so the arrow keys can take over", () => {
        const { area } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(55) });

        expect(document.activeElement).toBe(screen.getByRole("slider", { name: "Speed, maximum" }));
    });

    test("reports nothing when the press lands on an end", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(20) });

        expect(onChange).not.toHaveBeenCalled();
    });

    test("ignores a press with another mouse button", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 2, pointerId: 1, clientX: xOf(30) });

        expect(onChange).not.toHaveBeenCalled();
    });

    test("ignores the pointer passing over without a press", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(30) });

        expect(onChange).not.toHaveBeenCalled();
    });

    test("stops when the pointer is released", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(30) });
        fireEvent.pointerUp(area, { pointerId: 1, clientX: xOf(30) });
        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(50) });

        expect(onChange.mock.calls).toStrictEqual([[[30, 60]]]);
    });

    test("stops when the browser takes the pointer over", () => {
        const { area, onChange } = renderRange([20, 60]);

        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: xOf(30) });
        fireEvent.pointerCancel(area, { pointerId: 1 });
        fireEvent.pointerMove(area, { pointerId: 1, clientX: xOf(50) });

        expect(onChange.mock.calls).toStrictEqual([[[30, 60]]]);
    });
});
