import { SPRITE_EXTENT } from "../engine";
import { COLUMN_WIDTH } from "./constants";
import type { DriftLayer } from "./types";

/**
 * A layer for a canvas `width` CSS px wide and `height` CSS px of drift. It keeps the picture of `previous`, stretched
 * to the new width and pixel ratio and kept on the bottom, just as flakes keep their place when the canvas resizes.
 */
export function createDriftLayer(width: number, height: number, pixelRatio: number, previous?: DriftLayer): DriftLayer {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.ceil(height * pixelRatio);
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    // Melting not yet shown, in device px.
    let unsunk = 0;

    // drawImage() throws on an empty canvas, which a hidden one has.
    if (previous?.canvas.width) {
        const scaledHeight = (previous.canvas.height * pixelRatio) / previous.pixelRatio;
        context.drawImage(previous.canvas, 0, canvas.height - scaledHeight, canvas.width, scaledHeight);
    }

    function toPixels(cssPx: number): number {
        return Math.round(cssPx * pixelRatio);
    }

    return {
        canvas,
        pixelRatio,
        fill(column, from, to, color) {
            const left = toPixels(column * COLUMN_WIDTH);
            const top = toPixels(height - to);
            context.fillStyle = color;
            context.fillRect(left, top, toPixels((column + 1) * COLUMN_WIDTH) - left, toPixels(height - from) - top);
        },
        stamp(sprite, flake, x, lift) {
            const cos = Math.cos(flake.angle) * pixelRatio;
            const sin = Math.sin(flake.angle) * pixelRatio;
            const extent = flake.radius * SPRITE_EXTENT;

            // Fully opaque, because settled snow is solid: a faint flake on top would show the page through the drift.
            context.setTransform(cos, sin, -sin, cos, x * pixelRatio, (height - lift) * pixelRatio);
            context.drawImage(sprite, -extent, -extent, extent * 2, extent * 2);
            // The bands are filled without a transform.
            context.resetTransform();
        },
        sink(amount) {
            unsunk += amount * pixelRatio;
            const pixels = Math.floor(unsunk);
            unsunk -= pixels;

            // drawImage() throws on an empty canvas, which a hidden one has.
            if (pixels > 0 && canvas.width) {
                // "copy" replaces the whole picture, so the rows the shift uncovers at the top come out clear.
                context.globalCompositeOperation = "copy";
                context.drawImage(canvas, 0, pixels);
                context.globalCompositeOperation = "source-over";
            }

            return pixels / pixelRatio;
        },
    };
}
