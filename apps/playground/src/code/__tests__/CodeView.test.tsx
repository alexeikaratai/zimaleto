import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { INITIAL_OPTIONS } from "../../options";
import { CodeView } from "../CodeView";

let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
    writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(writeText);
});

afterEach(cleanup);

function renderView(): void {
    render(
        <CodeView
            options={{ ...INITIAL_OPTIONS, count: 300 }}
            mode="page"
        />,
    );
}

function shownCode(): string {
    return screen.getByRole("region", { name: "Code" }).querySelector("code")?.textContent ?? "";
}

describe("<CodeView>", () => {
    test("starts with the React code", () => {
        renderView();

        expect(shownCode()).toContain("<Snowfall\n    fullscreen\n    count={300}\n/>");
    });

    test("switches to plain JavaScript", () => {
        renderView();

        fireEvent.click(screen.getByRole("button", { name: "JavaScript" }));

        expect([
            shownCode(),
            screen.getByRole("button", { name: "JavaScript" }).getAttribute("aria-pressed"),
        ]).toStrictEqual([expect.stringContaining("createSnow({\n    count: 300,\n});"), "true"]);
    });

    test("switches to Vue", () => {
        renderView();

        fireEvent.click(screen.getByRole("button", { name: "Vue" }));

        expect(shownCode()).toContain('<Snowfall\n        fullscreen\n        :count="300"\n    />');
    });

    test("switches to Angular", () => {
        renderView();

        fireEvent.click(screen.getByRole("button", { name: "Angular" }));

        expect(shownCode()).toContain('<zima-snowfall\n            fullscreen\n            [count]="300"\n        />');
    });

    test("copies the code on show", () => {
        renderView();

        fireEvent.click(screen.getByRole("button", { name: "Copy code" }));

        expect(writeText).toHaveBeenCalledWith(shownCode());
    });

    test("copies a link to this setup", () => {
        renderView();

        fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

        expect(writeText).toHaveBeenCalledWith(
            `${window.location.origin}${window.location.pathname}#mode=page&count=300`,
        );
    });

    test("says when the copy worked", async () => {
        renderView();

        fireEvent.click(screen.getByRole("button", { name: "Copy code" }));

        expect((await screen.findByRole("status")).textContent).toBe("Code copied.");
    });
});
