# @zimaleto/zima-angular

Angular wrapper for [@zimaleto/zima](https://github.com/alexeikaratai/zimaleto/tree/main/packages/zima), a tiny canvas snowfall. It adds about 1.1 KB on top of the core once your app's production build has compiled it.

[Live demo](https://alexeikaratai.github.io/zimaleto/) · [Angular example](https://github.com/alexeikaratai/zimaleto/tree/main/examples/angular)

## Install

```sh
npm install @zimaleto/zima-angular
```

Angular 21 or later. The core comes with it, and this package re-exports its shapes and types.

## `<zima-snowfall>`

```ts
import { Component } from "@angular/core";
import { crystal, Snowfall } from "@zimaleto/zima-angular";

@Component({
    selector: "app-hero",
    imports: [Snowfall],
    template: `
        <section style="position: relative">
            <h1>Let it snow</h1>
            <zima-snowfall
                [density]="0.5"
                [shapes]="shapes"
            />
        </section>
    `,
})
export class Hero {
    protected readonly shapes = [crystal];
}
```

- `<zima-snowfall>` is a layer with the canvas inside. By default it fills the nearest ancestor with a `position` other than `static`. `fullscreen` covers the viewport instead; use it near the app root, because an ancestor with a `transform` or `filter` would make it cover that ancestor.
- Inputs are every [core option](https://github.com/alexeikaratai/zimaleto/tree/main/packages/zima#options), plus `paused` and `fullscreen`. A bare `fullscreen`, `paused`, `parallax` or `pauseWhenHidden` attribute means `true`.
- `class` and `style` style the layer, and a static `style` wins over its layout.
- `paused` freezes the snow and keeps the last frame on screen.
- `[ground]="ground"`, with `ground = drift()` in the component, lets the snow pile up at the bottom. `drift()` returns plain data, so a new drift passed later keeps the snow that has settled.
- `[pointer]="pointer"`, with `pointer = scatter()` in the component, lets the cursor stir the snow and, with a drift, knock it loose.
- A changed input goes to the running snowfall, which is never re-created. Arrays and weighted shapes compare by value, but functions compare by identity, so define custom shapes once. Angular sees a new array, not one edited in place, so pass a new one, as with signals.

## `zimaSnowfall`

For a canvas, or any element, that you render yourself:

```ts
import { Component, signal } from "@angular/core";
import { SnowfallDirective } from "@zimaleto/zima-angular";

@Component({
    selector: "app-banner",
    imports: [SnowfallDirective],
    template: `
        <canvas
            [zimaSnowfall]="{ density: 0.5, paused: isPaused() }"
            style="width: 100%; height: 300px"
        ></canvas>
    `,
})
export class Banner {
    protected readonly isPaused = signal(false);
}
```

- The canvas needs a CSS size. On any other element, the core adds a canvas that fills it.
- The options are one object, `paused` included. A bare `zimaSnowfall` attribute uses the defaults.

## A pause button

Snow that moves for more than five seconds next to other content needs a way to stop it ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)), and the reduced-motion setting alone doesn't count, because most visitors never turn it on. The layer is hidden from assistive technology and lets clicks through, so the button goes next to it:

```ts
import { Component, signal } from "@angular/core";
import { Snowfall } from "@zimaleto/zima-angular";

@Component({
    selector: "app-snow",
    imports: [Snowfall],
    template: `
        <button
            type="button"
            [attr.aria-pressed]="isPaused()"
            (click)="handleToggle()"
        >
            Pause snow
        </button>
        <zima-snowfall
            fullscreen
            [paused]="isPaused()"
        />
    `,
})
export class Snow {
    protected readonly isPaused = signal(false);

    protected handleToggle(): void {
        this.isPaused.update((isPaused) => !isPaused);
    }
}
```

## Zone.js, zoneless and server rendering

- Both work with zone.js and in zoneless apps. Every call into the core runs outside Angular's zone, so the frame loop doesn't trigger change detection.
- On the server, `<zima-snowfall>` renders an empty layer and the directive leaves its element as it is; the snow starts in the browser after the first render. The shapes, `drift()`, `scatter()`, `text()` and `image()` are safe to call on the server too.

## Testing your app

jsdom and happy-dom have no canvas, `matchMedia`, `ResizeObserver` or `IntersectionObserver`, so take the snow out of the component under test. `<zima-snowfall>` then stays an empty element:

```ts
TestBed.overrideComponent(Hero, {
    remove: { imports: [Snowfall] },
    add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] },
});
```

## License

[MIT](LICENSE)
