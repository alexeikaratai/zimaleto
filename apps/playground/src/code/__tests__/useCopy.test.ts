import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { STATUS_DURATION_MS } from "../constants";
import { useCopy } from "../useCopy";

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

function stubClipboard(writeText: (text: string) => Promise<void>): void {
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(writeText);
}

describe("useCopy", () => {
    test("puts the text on the clipboard", async () => {
        const writeText = vi.fn(() => Promise.resolve());
        stubClipboard(writeText);
        const { result } = renderHook(() => useCopy());

        await act(() => result.current.copy("<Snowfall />", "code"));

        expect(writeText).toHaveBeenCalledWith("<Snowfall />");
    });

    test("reports what it copied", async () => {
        stubClipboard(() => Promise.resolve());
        const { result } = renderHook(() => useCopy());

        await act(() => result.current.copy("https://example.com/#count=300", "link"));

        expect(result.current.status).toBe("link");
    });

    test("reports a refusal", async () => {
        stubClipboard(() => Promise.reject(new Error("not allowed")));
        const { result } = renderHook(() => useCopy());

        await act(() => result.current.copy("<Snowfall />", "code"));

        expect(result.current.status).toBe("failed");
    });

    test("clears the status after a moment", async () => {
        stubClipboard(() => Promise.resolve());
        const { result } = renderHook(() => useCopy());
        await act(() => result.current.copy("<Snowfall />", "code"));

        act(() => vi.advanceTimersByTime(STATUS_DURATION_MS));

        expect(result.current.status).toBe("idle");
    });

    test("gives a new copy's status its full time", async () => {
        stubClipboard(() => Promise.resolve());
        const { result } = renderHook(() => useCopy());
        await act(() => result.current.copy("<Snowfall />", "code"));
        act(() => vi.advanceTimersByTime(STATUS_DURATION_MS - 500));

        await act(() => result.current.copy("https://example.com/", "link"));
        act(() => vi.advanceTimersByTime(1000));

        expect(result.current.status).toBe("link");
    });

    test("stops its timer when it's gone", async () => {
        stubClipboard(() => Promise.resolve());
        const clearTimeout = vi.spyOn(window, "clearTimeout");
        const { result, unmount } = renderHook(() => useCopy());
        await act(() => result.current.copy("<Snowfall />", "code"));
        clearTimeout.mockClear();

        unmount();

        expect(clearTimeout).toHaveBeenCalledOnce();
    });
});
