# @zimaleto/zima

## 0.5.1

### Patch Changes

- [#38](https://github.com/alexeikaratai/zimaleto/pull/38) [`08b123d`](https://github.com/alexeikaratai/zimaleto/commit/08b123dfa2a68d893885ab0d34bd02deb43ad65e) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - The cursor clears a drift of a see-through color, such as `rgba(255, 255, 255, 0.8)`, as fully as an opaque one, instead of leaving a faint bowl where it dug.

## 0.5.0

### Minor Changes

- [#35](https://github.com/alexeikaratai/zimaleto/pull/35) [`1dfd874`](https://github.com/alexeikaratai/zimaleto/commit/1dfd8747ef0efd89ddcdcc5cf47eb6b0b3a11583) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Let the cursor stir the snow: the new `pointer` option takes `scatter({ radius })`, and falling flakes near the cursor's path are pushed aside, while a `drift()` it sweeps through is scooped out and its snow thrown up to settle again further on. `radius` is how far the cursor reaches, 60 px by default. It follows pointer moves on the window, so the snow still lets clicks through, and it stays off under reduced motion unless `reducedMotion` is `"ignore"`. Only bundles that import `scatter` pay for it. The wrappers re-export `scatter` and pass `pointer` as a prop or input.

### Patch Changes

- [#36](https://github.com/alexeikaratai/zimaleto/pull/36) [`2368000`](https://github.com/alexeikaratai/zimaleto/commit/2368000f8a3927422f6816fa4e870267c072a2c4) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - A melting drift stays solid: the snow that lands on it no longer leaves thin dark lines through the drift.

## 0.4.1

### Patch Changes

- [#33](https://github.com/alexeikaratai/zimaleto/pull/33) [`e6980ff`](https://github.com/alexeikaratai/zimaleto/commit/e6980ffe21da35b15a77e587dd5cc3fb0f85a689) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Settled snow stays solid: faint flakes no longer leave see-through spots on the drift, and a flake rests on the snow it fell on instead of on top of the snow it brings, so it no longer leaves a dark pocket over a lower neighbor.

## 0.4.0

No changes in this release.

## 0.3.2

No changes in this release.

## 0.3.1

### Patch Changes

- [#24](https://github.com/alexeikaratai/zimaleto/pull/24) [`b4c01a0`](https://github.com/alexeikaratai/zimaleto/commit/b4c01a00d27612cc8561649ae8d9479bbf4a02a7) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Run in browsers from 2020 on (Chrome 80, Firefox 74, Safari 14): the packages now target ES2020 instead of ES2022, and no longer call `Array.prototype.at()` or `Object.hasOwn()`, which crashed the page in older browsers.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- [#12](https://github.com/alexeikaratai/zimaleto/pull/12) [`a2fdabb`](https://github.com/alexeikaratai/zimaleto/commit/a2fdabbbf23d8fa2040f411633fb7657aa8f1819) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Add more snowflakes: `dendrite`, the classic fern-like snowflake; `crystals(count, seed?)`, which returns up to 32 different stellar crystals that are the same on every page load; and `bokeh`, an out-of-focus flake that adds depth. The crystals are drawn like real ones, with arms that narrow towards the tip and side branches thinner than the arm. Unused shapes are tree-shaken, so `import { createSnow }` doesn't grow. The React package re-exports them all.

- [#14](https://github.com/alexeikaratai/zimaleto/pull/14) [`d973558`](https://github.com/alexeikaratai/zimaleto/commit/d97355887e1d2b5a029dc629b84b28f29604d375) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Add snow drifts: the new `ground` option takes `drift({ depth, melt })`, and flakes that reach the bottom of the canvas settle into a layer of snow that builds up in gentle mounds, white in the first color with the flakes on top in their own. `depth` is the deepest it gets, 40 px by default, and `melt` how fast it sinks. Only bundles that import `drift` pay for it. The React package re-exports `drift` and passes `ground` as a prop.

## 0.1.1

### Patch Changes

- [#10](https://github.com/alexeikaratai/zimaleto/pull/10) [`d970371`](https://github.com/alexeikaratai/zimaleto/commit/d970371d33c3ec29462c412dbf6d1ec87d3c54cf) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Cap the frame rate at 100 fps by default. Displays up to 100 Hz still draw every frame, while faster ones skip frames, such as 60 fps at 120 Hz, which cuts the snow's CPU use there by about a third. Set `fps: Infinity` to draw every frame.

## 0.1.0

### Minor Changes

- [#7](https://github.com/alexeikaratai/zimaleto/pull/7) [`c227c92`](https://github.com/alexeikaratai/zimaleto/commit/c227c921f1d28219bbdc93284ed49698f53e08d6) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - First release. `@zimaleto/zima` is a zero-dependency canvas snowfall with built-in shapes, live options, reduced-motion support and a `<script>` build. `@zimaleto/zima-react` adds `<Snowfall>` and `useSnowfall()` for React 19.
