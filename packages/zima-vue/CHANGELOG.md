# @zimaleto/zima-vue

## 0.4.1

### Patch Changes

- Updated dependencies [[`e6980ff`](https://github.com/alexeikaratai/zimaleto/commit/e6980ffe21da35b15a77e587dd5cc3fb0f85a689)]:
  - @zimaleto/zima@0.4.1

## 0.4.0

### Patch Changes

- Updated dependencies []:
  - @zimaleto/zima@0.4.0

## 0.3.2

### Patch Changes

- [#26](https://github.com/alexeikaratai/zimaleto/pull/26) [`52f7186`](https://github.com/alexeikaratai/zimaleto/commit/52f7186b9f2476eb4c83703217b9f77d856c0324) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Depend on the exact version of `@zimaleto/zima` that the wrapper is released with, instead of a `^` range, so pinning a wrapper also pins the core it was tested with.
- Updated dependencies []:
  - @zimaleto/zima@0.3.2

## 0.3.1

### Patch Changes

- [#24](https://github.com/alexeikaratai/zimaleto/pull/24) [`b4c01a0`](https://github.com/alexeikaratai/zimaleto/commit/b4c01a00d27612cc8561649ae8d9479bbf4a02a7) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Run in browsers from 2020 on (Chrome 80, Firefox 74, Safari 14): the packages now target ES2020 instead of ES2022, and no longer call `Array.prototype.at()` or `Object.hasOwn()`, which crashed the page in older browsers.
- Updated dependencies [[`b4c01a0`](https://github.com/alexeikaratai/zimaleto/commit/b4c01a00d27612cc8561649ae8d9479bbf4a02a7)]:
  - @zimaleto/zima@0.3.1

## 0.3.0

### Minor Changes

- [#21](https://github.com/alexeikaratai/zimaleto/pull/21) [`e9d05d8`](https://github.com/alexeikaratai/zimaleto/commit/e9d05d8925ea63a3632ee4df96cd2d6f950e62de) Thanks [@alexeikaratai](https://github.com/alexeikaratai)! - Add `@zimaleto/zima-vue`, the Vue 3.5 wrapper: a `<Snowfall>` component with the same props as the React one, and a `useSnowfall()` composable for a canvas you render yourself. It re-exports the core's shapes, `drift()` and types, and renders an empty canvas on the server.

### Patch Changes

- Updated dependencies []:
  - @zimaleto/zima@0.3.0
