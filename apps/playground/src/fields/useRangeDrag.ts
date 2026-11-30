import { type PointerEvent, useRef } from "react";
import { THUMB_SIZE } from "./constants";
import { moveEnd, pickEnd, valueAt } from "./rangeMath";
import type { RangeDrag, RangeDragOptions, RangeEnd } from "./types";

/**
 * Dragging on a two-ended slider: a press anywhere on it moves the nearer end there, and the drag keeps moving that
 * end. When both ends meet, the drag's direction picks the end. The inputs underneath stay for the keyboard.
 */
export function useRangeDrag({ value, bounds, onChange }: RangeDragOptions): RangeDrag {
    const lowRef = useRef<HTMLInputElement>(null);
    const highRef = useRef<HTMLInputElement>(null);
    const isDraggingRef = useRef(false);
    const endRef = useRef<RangeEnd | undefined>(undefined);

    function moveTo(event: PointerEvent<HTMLDivElement>): void {
        const pointerValue = valueAt(event.clientX, event.currentTarget.getBoundingClientRect(), THUMB_SIZE, bounds);
        const end = endRef.current ?? pickEnd(pointerValue, value);

        if (end === undefined) {
            return;
        }

        endRef.current = end;
        (end === "low" ? lowRef : highRef).current?.focus({ preventScroll: true });

        const next = moveEnd(end, pointerValue, value);

        if (next[0] !== value[0] || next[1] !== value[1]) {
            onChange(next);
        }
    }

    function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
        if (event.button !== 0) {
            return;
        }

        // Keeps the press from selecting text, and the drag going when the pointer leaves the slider.
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        isDraggingRef.current = true;
        endRef.current = undefined;
        moveTo(event);
    }

    function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
        if (isDraggingRef.current) {
            moveTo(event);
        }
    }

    function handlePointerEnd(): void {
        isDraggingRef.current = false;
        endRef.current = undefined;
    }

    return {
        lowRef,
        highRef,
        pointerHandlers: {
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerEnd,
            onPointerCancel: handlePointerEnd,
        },
    };
}
