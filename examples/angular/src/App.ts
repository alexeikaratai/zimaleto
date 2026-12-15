import { Component, signal } from "@angular/core";
import { crystal, dot, drift, Snowfall } from "@zimaleto/zima-angular";

@Component({
    selector: "app-root",
    imports: [Snowfall],
    template: `
        <!-- Snow inside the header: the layer fills it, and the snow piles up at its bottom. -->
        <header class="hero">
            <h1>Let it snow</h1>
            <button
                type="button"
                (click)="handleToggle()"
            >
                {{ isPaused() ? "Start" : "Stop" }}
            </button>
            <zima-snowfall
                [density]="0.4"
                [shapes]="shapes"
                [ground]="ground"
                [paused]="isPaused()"
            />
        </header>
    `,
})
export class App {
    protected readonly shapes = [dot, { shape: crystal, weight: 0.3 }];
    protected readonly ground = drift({ depth: 32 });
    protected readonly isPaused = signal(false);

    protected handleToggle(): void {
        this.isPaused.update((isPaused) => !isPaused);
    }
}
