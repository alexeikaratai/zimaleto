# @zimaleto/zima-angular

## 0.5.1

### Patch Changes

- Updated dependencies [[`08b123d`](https://github.com/alexeikaratai/zimaleto/commit/08b123dfa2a68d893885ab0d34bd02deb43ad65e)]:
  - @zimaleto/zima@0.5.1

## 0.5.0

### Minor Changes

- [#35](https://github.com/alexeikaratai/zimaleto/pull/35) [`1dfd874`](https://github.com/alexeikaratai/zimaleto/commit/1dfd8747ef0efd89ddcdcc5cf47eb6b0b3a11583) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Let the cursor stir the snow: the new `pointer` option takes `scatter({ radius })`, and falling flakes near the cursor's path are pushed aside, while a `drift()` it sweeps through is scooped out and its snow thrown up to settle again further on. `radius` is how far the cursor reaches, 60 px by default. It follows pointer moves on the window, so the snow still lets clicks through, and it stays off under reduced motion unless `reducedMotion` is `"ignore"`. Only bundles that import `scatter` pay for it. The wrappers re-export `scatter` and pass `pointer` as a prop or input.

### Patch Changes

- Updated dependencies [[`1dfd874`](https://github.com/alexeikaratai/zimaleto/commit/1dfd8747ef0efd89ddcdcc5cf47eb6b0b3a11583), [`2368000`](https://github.com/alexeikaratai/zimaleto/commit/2368000f8a3927422f6816fa4e870267c072a2c4)]:
  - @zimaleto/zima@0.5.0

## 0.4.1

### Patch Changes

- Updated dependencies [[`e6980ff`](https://github.com/alexeikaratai/zimaleto/commit/e6980ffe21da35b15a77e587dd5cc3fb0f85a689)]:
  - @zimaleto/zima@0.4.1

## 0.4.0

### Minor Changes

- [#29](https://github.com/alexeikaratai/zimaleto/pull/29) [`86180c9`](https://github.com/alexeikaratai/zimaleto/commit/86180c99b7390bd5a4250ab8298dab31ed11c3a0) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Add `@zimaleto/zima-angular`, the Angular 21+ wrapper: a standalone `<zima-snowfall>` component with a signal input for every core option plus `paused` and `fullscreen`, and a `zimaSnowfall` directive for a canvas you render yourself. It works with zone.js and zoneless, runs the snow outside Angular's zone, renders an empty layer on the server, and re-exports the core's shapes, `drift()` and types.

### Patch Changes

- Updated dependencies []:
  - @zimaleto/zima@0.4.0
