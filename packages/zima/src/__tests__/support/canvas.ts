import { vi } from "vitest";

/** A flake as the engine drew it: the center of its sprite on the canvas in device px, and the sprite's size. */
export type DrawnFlake = {
    x: number;
    y: number;
    size: number;
};

/** Whether any pixel on the canvas is at least partly opaque. */
export function hasVisiblePixels(canvas: HTMLCanvasElement): boolean {
    return opaqueArea(canvas) > 0;
}

/** How much of the canvas is painted, in device px², with each pixel counted by its opacity. */
export function opaqueArea(canvas: HTMLCanvasElement): number {
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let area = 0;

    for (let index = 3; index < data.length; index += 4) {
        area += (data[index] as number) / 255;
    }

    return area;
}

/** How many pixels are less than opaque under an opaque one in the same column of device pixels: gaps in solid snow. */
export function buriedGaps(canvas: HTMLCanvasElement): number {
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const { width, height } = canvas;
    const { data } = context.getImageData(0, 0, width, height);
    let gaps = 0;

    for (let x = 0; x < width; x += 1) {
        let isBuried = false;

        for (let y = 0; y < height; y += 1) {
            const isOpaque = data[(y * width + x) * 4 + 3] === 255;
            gaps += Number(isBuried && !isOpaque);
            isBuried ||= isOpaque;
        }
    }

    return gaps;
}

/** How opaque a row of device pixels is on average, from 0 to 1, counted from the top. */
export function rowOpacity(canvas: HTMLCanvasElement, row: number): number {
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const { data } = context.getImageData(0, row, canvas.width, 1);
    let total = 0;

    for (let index = 3; index < data.length; index += 4) {
        total += (data[index] as number) / 255;
    }

    return total / canvas.width;
}

/** Records every flake drawn on the canvas from now on. Call it once per test and canvas. */
export function recordDrawnFlakes(canvas: HTMLCanvasElement): DrawnFlake[] {
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const { drawImage } = context;
    const flakes: DrawnFlake[] = [];

    vi.spyOn(context, "drawImage").mockImplementation((...args: unknown[]) => {
        const { e, f } = context.getTransform();
        flakes.push({ x: e, y: f, size: args[3] as number });
        Reflect.apply(drawImage, context, args);
    });

    return flakes;
}
