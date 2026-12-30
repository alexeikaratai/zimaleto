# @zimaleto/zima-vue

Vue 3.5 wrapper for [@zimaleto/zima](https://github.com/alexeikaratai/zimaleto/tree/main/packages/zima), a tiny canvas snowfall. It adds ≤ 700 B on top of the core.

[Live demo](https://alexeikaratai.github.io/zimaleto/) · [Vue example](https://github.com/alexeikaratai/zimaleto/tree/main/examples/vue)

## Install

```sh
npm install @zimaleto/zima-vue
```

The core comes with it, and this package re-exports its shapes and types.

## `<Snowfall>`

```vue
<script setup lang="ts">
import { crystal, Snowfall } from "@zimaleto/zima-vue";
</script>

<template>
    <section style="position: relative">
        <h1>Let it snow</h1>
        <Snowfall
            :density="0.5"
            :shapes="[crystal]"
        />
    </section>
</template>
```

- By default the canvas fills its parent, which needs a `position` other than `static`. `fullscreen` covers the viewport instead; render it near the app root, because an ancestor with a `transform` or `filter` would make it cover that ancestor.
- Props are every [core option](https://github.com/alexeikaratai/zimaleto/tree/main/packages/zima#options), plus `paused` and `fullscreen`, in camelCase or kebab-case (`:pause-when-hidden="false"`). Other attributes, such as `class`, `style` and `data-*`, go to the `<canvas>`, which is also the component's `$el`.
- `paused` freezes the snow and keeps the last frame on screen.
- `:ground="drift()"` lets the snow pile up at the bottom. `drift()` returns plain data, so calling it in the template doesn't reset the drift.
- `:pointer="scatter()"` lets the cursor stir the snow and, with a drift, knock it loose. `scatter()` returns plain data too, so it's safe in the template.
- A prop change goes to the running snowfall, which is never re-created. Arrays and weighted shapes compare by value, but functions compare by identity, so define custom shapes once, outside the template.

## `useSnowfall()`

For a canvas, or any element, that you render yourself:

```vue
<script setup lang="ts">
import { useSnowfall } from "@zimaleto/zima-vue";
import { ref, useTemplateRef } from "vue";

const isPaused = ref(false);
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
useSnowfall(canvas, () => ({ density: 0.5, paused: isPaused.value }));
</script>

<template>
    <canvas
        ref="canvas"
        style="width: 100%; height: 300px"
    />
</template>
```

- The canvas needs a CSS size.
- The target is a template ref, a getter or an element. The snow starts once the element is there, moves when the target points to another element, and stops when the component unmounts.
- The options are an object, a ref, a reactive object or a getter. Changed options go to the running snowfall, also when an array in them is edited in place.

## A pause button

Snow that moves for more than five seconds next to other content needs a way to stop it ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)), and the reduced-motion setting alone doesn't count, because most visitors never turn it on. The canvas is hidden from assistive technology and lets clicks through, so the button goes next to it:

```vue
<script setup lang="ts">
import { Snowfall } from "@zimaleto/zima-vue";
import { ref } from "vue";

const isPaused = ref(false);
</script>

<template>
    <button
        type="button"
        :aria-pressed="isPaused"
        @click="isPaused = !isPaused"
    >
        Pause snow
    </button>
    <Snowfall
        fullscreen
        :paused="isPaused"
    />
</template>
```

## Nuxt and server rendering

On the server, `<Snowfall>` renders an empty `<canvas>` and touches no browser API; the snow starts in the browser. The shapes, `drift()`, `scatter()`, `text()` and `image()` are safe to call on the server too: `image()` loads its picture only when a snowfall needs it.

## Testing your app

jsdom has no canvas, `matchMedia`, `ResizeObserver` or `IntersectionObserver`, so mock the package in component tests:

```ts
vi.mock("@zimaleto/zima-vue", () => ({ Snowfall: { render: () => null }, useSnowfall: () => undefined }));
```

## License

[MIT](LICENSE)
