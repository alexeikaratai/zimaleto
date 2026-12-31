import { COLUMN_WIDTH, cut, GROWTH, type GroundLayer } from "../ground";
import { finitePositiveOr, type Settings } from "../options";
import { type Flake, type Random, spawnFlake, swayOffset } from "../physics";
import {
    CARRY,
    DEFAULT_RADIUS,
    DIG_SHARE,
    FADE_SECONDS,
    KICK,
    MAX_SPRAY,
    MAX_SWEEP_SPEED,
    MIN_SPEED,
    PUSH,
    SPREAD,
} from "./constants";
import type { Pointer, PointerLayer, ScatterOptions, ScatterPointer, Velocity } from "./types";

function createScatter(canvas: HTMLCanvasElement, settings: Settings, radius: number): PointerLayer {
    const velocities = new Map<Flake, Velocity>();
    // Loose snow in the air, with its y after the last step. Steps only move flakes down, so one that's higher than
    // that went back to the top: the ground took it.
    const spray = new Map<Flake, number>();
    const sprayRadius = Math.max(1, settings.size[0]);
    // A loose flake brings back as much snow as it took when it settles again.
    const snowPerSpray = sprayRadius * sprayRadius * GROWTH;
    const digRadius = radius * DIG_SHARE;
    // The pointer in client px: where it is now, and where the last sweep ended.
    let pointerX: number | undefined;
    let pointerY = 0;
    let sweptX: number | undefined;
    let sweptY = 0;
    // Snow knocked loose that isn't a whole flake yet, in column-px.
    let loose = 0;
    // What the current sweep throws loose snow into, and how fast the cursor goes, in CSS px per second.
    let sweepBottom = 0;
    let sweepFlakes: Flake[] = [];
    let sweepRandom: Random;
    let sweepVelocityX = 0;
    let sweepVelocityY = 0;

    function handlePointerMove(event: PointerEvent): void {
        pointerX = event.clientX;
        pointerY = event.clientY;
    }

    // A column of settled snow went down from one height to another, and the snow it lost flies up.
    function handleCut(column: number, from: number, to: number): void {
        const x = (column + 0.5) * COLUMN_WIDTH;
        const y = sweepBottom - to;
        loose += from - to;

        for (; loose >= snowPerSpray; loose -= snowPerSpray) {
            if (spray.size < MAX_SPRAY) {
                const flake = spawnFlake(settings, sweepRandom, 0, 0);
                flake.radius = sprayRadius;
                flake.x = x - swayOffset(flake);
                flake.y = y - sprayRadius - 1;
                sweepFlakes.push(flake);
                spray.set(flake, flake.y);
                velocities.set(flake, {
                    x: sweepVelocityX * CARRY + (sweepRandom() - 0.5) * 2 * SPREAD,
                    y: Math.min(0, sweepVelocityY * CARRY) - KICK * (0.5 + sweepRandom() / 2),
                });
            }
        }
    }

    // Takes out the loose snow that settled, and forgets any that a refresh trimmed away.
    function collectSpray(flakes: Flake[]): void {
        let found = 0;

        for (let index = flakes.length - 1; index >= 0; index -= 1) {
            const flake = flakes[index] as Flake;
            const lastY = spray.get(flake);

            if (lastY !== undefined && flake.y < lastY) {
                flakes.splice(index, 1);
                spray.delete(flake);
                velocities.delete(flake);
            } else if (lastY !== undefined) {
                found += 1;
            }
        }

        if (found < spray.size) {
            for (const flake of spray.keys()) {
                if (!flakes.includes(flake)) {
                    spray.delete(flake);
                    velocities.delete(flake);
                }
            }
        }
    }

    // Moves the flakes the cursor pushed, and lets their speed fade.
    function coast(seconds: number): void {
        const fade = Math.exp(-seconds / FADE_SECONDS);

        for (const [flake, velocity] of velocities) {
            flake.x += velocity.x * seconds;
            flake.y += velocity.y * seconds;
            velocity.x *= fade;
            velocity.y *= fade;

            if (Math.abs(velocity.x) + Math.abs(velocity.y) < MIN_SPEED) {
                velocities.delete(flake);
            }
        }

        for (const flake of spray.keys()) {
            spray.set(flake, flake.y);
        }
    }

    // The cursor moved by `dx`, `dy` client px in `seconds` from where the last sweep ended.
    function sweep(
        flakes: Flake[],
        random: Random,
        ground: GroundLayer | undefined,
        dx: number,
        dy: number,
        seconds: number,
    ): void {
        const { left, top } = canvas.getBoundingClientRect();
        const startX = (sweptX as number) - left;
        const startY = sweptY - top;
        const lengthSquared = dx * dx + dy * dy;
        const speed = Math.sqrt(lengthSquared) / seconds;
        sweepVelocityX = dx / seconds;
        sweepVelocityY = dy / seconds;

        for (const flake of flakes) {
            const x = flake.x + swayOffset(flake);
            const along = Math.min(1, Math.max(0, ((x - startX) * dx + (flake.y - startY) * dy) / lengthSquared));
            const offsetX = x - startX - along * dx;
            const offsetY = flake.y - startY - along * dy;
            const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);

            // Snow the cursor just threw up would be pushed straight back down, so loose snow is left alone.
            if (distance < radius && !spray.has(flake)) {
                // Near the path a flake takes on the push almost fully; at the edge of the reach, hardly at all.
                const share = 1 - distance / radius;
                const push = (speed * PUSH) / (distance || 1);
                const velocity = velocities.get(flake) ?? { x: 0, y: 0 };
                velocity.x += (offsetX * push + sweepVelocityX * CARRY - velocity.x) * share;
                velocity.y += (offsetY * push + sweepVelocityY * CARRY - velocity.y) * share;
                velocities.set(flake, velocity);
            }
        }

        const snow = ground?.settled?.();

        if (snow) {
            // Steps of half the scoop leave no ridges between scoops.
            const steps = Math.ceil(Math.sqrt(lengthSquared) / (digRadius / 2));
            const [heights, { canvas: picture, pixelRatio }, bottom] = snow;
            const context = picture.getContext("2d") as CanvasRenderingContext2D;
            sweepBottom = bottom;
            sweepFlakes = flakes;
            sweepRandom = random;
            context.globalCompositeOperation = "destination-out";
            // It erases as much as the fill is opaque, and the drift leaves its snow's color, which may be see-through.
            context.fillStyle = "#000";

            for (let index = 1; index <= steps; index += 1) {
                const x = startX + (dx * index) / steps;
                const y = startY + (dy * index) / steps;
                // The picture's bottom is the canvas's, so this is the cursor's height in its pixels.
                const pictureY = picture.height - (bottom - y) * pixelRatio;
                cut(heights, x, bottom - y, digRadius, handleCut);
                // The height map can't hold an overhang, so everything above the scoop's lower edge goes: the half of
                // the picture above the cursor, and the round bottom of the scoop below it.
                context.clearRect((x - digRadius) * pixelRatio, 0, digRadius * 2 * pixelRatio, pictureY);
                context.beginPath();
                context.arc(x * pixelRatio, pictureY, digRadius * pixelRatio, 0, Math.PI);
                context.fill();
            }
            context.globalCompositeOperation = "source-over";
        }
    }

    addEventListener("pointermove", handlePointerMove, { passive: true });

    return {
        move(flakes, elapsedMs, random, ground) {
            const seconds = elapsedMs / 1000;

            if (spray.size) {
                collectSpray(flakes);
            }
            coast(seconds);

            if (pointerX !== undefined && (pointerX !== sweptX || pointerY !== sweptY)) {
                const dx = pointerX - (sweptX as number);
                const dy = pointerY - sweptY;
                const isSweep = sweptX !== undefined && Math.sqrt(dx * dx + dy * dy) < MAX_SWEEP_SPEED * seconds;

                if (isSweep) {
                    sweep(flakes, random, ground, dx, dy, seconds);
                }
                sweptX = pointerX;
                sweptY = pointerY;
            }
        },
        stop() {
            removeEventListener("pointermove", handlePointerMove);
            // Loose snow left in the air would fall on as flakes of the snowfall's own, beyond its count.
            sweepFlakes.splice(0, sweepFlakes.length, ...sweepFlakes.filter((flake) => !spray.has(flake)));
        },
    };
}

// Shared by every scatter() value, so two values with the same options compare equal field by field.
function startScatter(this: ScatterPointer, canvas: HTMLCanvasElement, settings: Settings): PointerLayer | undefined {
    const isReduced = settings.reducedMotion !== "ignore" && matchMedia("(prefers-reduced-motion: reduce)").matches;

    return isReduced ? undefined : createScatter(canvas, settings, this.radius);
}

/**
 * Lets the cursor stir the snow: falling flakes near its path are pushed aside, and settled snow it sweeps through,
 * such as a `drift()`, is knocked loose and thrown up to settle again further on. It stays off while the visitor asks
 * for reduced motion, unless `reducedMotion` is `"ignore"`. It returns plain data, so two calls with the same options
 * compare equal.
 *
 * @example
 * createSnow({ ground: drift(), pointer: scatter() });
 */
export function scatter(options: ScatterOptions = {}): Pointer {
    const pointer: ScatterPointer = {
        radius: finitePositiveOr(options.radius, DEFAULT_RADIUS),
        start: startScatter,
    };

    return pointer;
}
