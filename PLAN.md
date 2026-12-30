# zimaleto — Project Plan

> Tiny, zero-dependency canvas snowfall. Framework-agnostic TypeScript core + thin framework wrappers (React, Vue and Angular).

Status: **0.4.0 released**, with M9 · Vue since 0.3.0 and M10 · Angular since 0.4.0 (§12); M11 · Cursor is merged and goes out in 0.5.0 (§11) · Last updated: 2026-12-30 · Repo: [alexeikaratai/zimaleto](https://github.com/alexeikaratai/zimaleto) · npm: `@zimaleto/*`

Working rules and code style: [CLAUDE.md](CLAUDE.md).

---

## 1. Goals

- **Tiny core.** `@zimaleto/zima`: zero dependencies, SSR-safe, tree-shakeable, **≤ 2.55 KB min+brotli**.
- **Thin wrappers.** Each framework gets its own small package on top of the core. `@zimaleto/zima-react` adds **≤ 650 B**, `@zimaleto/zima-vue` (M9) **≤ 700 B**, and `@zimaleto/zima-angular` (M10) about 1.1 KB once an app's production build has compiled it (≤ 1.7 KB as published, §7).
- **Works without a framework.** `createSnow()` with no element puts snow over the whole page, and the same call works from a `<script>` tag through the CDN build.
- **Configurable flakes.** Count/density, size, fall speed, wind and gusts, sway, rotation, opacity, one color or a list, shape variants (built-in and custom), parallax.
- **Well-behaved.** Respects `prefers-reduced-motion`, pauses when the tab or canvas is hidden, handles HiDPI, uses `pointer-events: none`, never shifts the page layout.

### Backlog

Snow piling up on page elements (M12; M8 covers the bottom of the canvas), scroll interaction (M11 covers the mouse), a WebGL renderer, rendering in a worker via OffscreenCanvas, a `<zimaleto-snow>` web component, and effects beyond snow (§13).

---

## 2. Tech stack

Versions are the latest on the public npm registry as of 2026-12-15 and are never copied from other projects. All peer ranges are compatible. A package added later is installed at its latest version.

| Area | Tool | Version | Notes |
|---|---|---|---|
| Runtime (dev) | Node via nvm | **26.13.x LTS** | `.nvmrc` = `26` |
| Package manager | pnpm workspaces | 12.29.x | `packageManager` field pins it; `catalog:` keeps shared versions in one place |
| Monorepo orchestration | Turborepo | 2.11.x | task graph + local cache |
| Language | TypeScript | 7.0.x | native compiler; used for type-checking only. 7.0 ships no JS API; nothing in this stack needs one, but Angular's compiler does, so the Angular wrapper and its example use 6.0 (§12) |
| Library build | tsdown (Rolldown) | 0.23.x | successor of tsup; supports TS 7; declarations generated via `isolatedDeclarations` (oxc) |
| UI | React / React DOM | 19.3.x | wrapper peer: `^19` |
| UI | Vue | 3.5.x | wrapper peer: `^3.5` |
| UI | Angular | 22.3.x | wrapper peer: `^21.0.0 \|\| ^22.0.0`; built by `@angular/build:library`, tested through Analog's Vite plugin 3.1.x, on TypeScript 6.0 (§12) |
| Types | @types/react / @types/react-dom / @types/node | 19.3.x / 19.3.x / 26.6.x | React ships without types; Node types are for the `dist` tests, which read the built files |
| Build checks | acorn | 8.19.x | the `dist` tests parse each build as ES2020 (§4) |
| Playground | Vite + @vitejs/plugin-react | 8.4.x / 6.3.x | also deployed as the demo on GitHub Pages |
| Playground: share link | zod (`zod/mini`) | 4.6.x | checks the values a share link brings in; only the playground uses it |
| Example app | Next.js | 16.5.x | the App Router example; `next build` type-checks with TypeScript 7 |
| Example app: Vue | @vitejs/plugin-vue | 6.1.x | compiles the Vue example's single-file component |
| Tests | **Vitest** + @vitest/ui | 5.1.x | single test runner for every package; the UI backs `pnpm test:ui`; see §8 |
| Tests: coverage | @vitest/coverage-v8 | 5.1.x | thresholds enforced in CI |
| Tests: real browser | @vitest/browser-playwright + Playwright (Chromium) | 5.1.x / 1.66.x | real canvas, observers, rAF |
| Tests: DOM / React | happy-dom + @testing-library/react + @testing-library/dom | 21.0.x / 16.3.x / 10.4.x | React wrapper tests; the DOM package is a required peer of Testing Library React |
| Tests: Vue | @vue/test-utils | 2.6.x | Vue wrapper tests; @testing-library/vue hasn't had a release since 2024 |
| Lint + format | Biome | 2.6.x | the only linter and formatter (no Prettier, no ESLint); run from the root |
| Git hooks | husky | 9.1.x | pre-commit runs Biome on staged files |
| Size budget | size-limit + preset-small-lib | 14.3.x | fails CI if a budget is exceeded |
| Package checks | publint + @arethetypeswrong/core | 0.3.x / 0.18.x | run by tsdown; they fail CI through `failOnWarn` (§4) |
| Releases | Changesets + @changesets/changelog-github | 3.2.x / 2.0.x | `changesets/action` v2; npm trusted publishing with staged releases (OIDC, provenance) |

---

## 3. Repository layout

```
zimaleto/
├─ .nvmrc                      # 26
├─ .npmrc                      # registry=https://registry.npmjs.org/ (pinned per project)
├─ .gitattributes              # LF line endings everywhere
├─ .husky/pre-commit           # Biome on staged files
├─ .vscode/extensions.json     # recommends the Biome extension (settings.json stays local)
├─ CLAUDE.md                   # working rules and code style
├─ LICENSE                     # MIT
├─ README.md
├─ package.json                # private root; packageManager, engines.node >=26 (root only)
├─ SECURITY.md                 # how to report a vulnerability, and how releases are protected
├─ scripts/release-plan.sh     # decides whether the release jobs open a Version PR, stage a version, or do nothing
├─ pnpm-workspace.yaml         # packages/*, apps/*, examples/*, catalog
├─ turbo.json
├─ biome.json
├─ tsconfig.base.json
├─ vitest.config.ts            # root: test.projects → one watch UI + merged coverage locally
├─ .changeset/
├─ .github/
│  ├─ actions/setup/           # pnpm, Node from .nvmrc, pnpm install
│  ├─ workflows/ci.yml         # lint → typecheck → build → test; on main, then the deploy and the release
│  └─ dependabot.yml           # keeps the pinned action SHAs current
├─ packages/
│  ├─ zima/                    # @zimaleto/zima (core)
│  │  ├─ src/
│  │  │  ├─ index.ts           # public API: createSnow() and the re-exports
│  │  │  ├─ engine/            # every module: index.ts (its barrel), types.ts, constants.ts, then the code
│  │  │  │  ├─ engine.ts       # createEngine(): state, frame loop, sizing, options, lifecycle
│  │  │  │  ├─ canvas.ts       # adds or adopts the canvas, styles it, positions the container
│  │  │  │  ├─ sprites.ts      # pre-rendered flake sprites and shape readiness
│  │  │  │  ├─ clock.ts        # the browser clock
│  │  │  │  ├─ types.ts        # the public Snow type, the Clock type, the sprite lookup
│  │  │  │  └─ __tests__/      # browser tests by topic: canvas, drawing, resize, lifecycle, timing, …
│  │  │  ├─ ground/            # what happens at the bottom: drift() (M8)
│  │  │  │  ├─ drift.ts        # the public factory: settling, melting and the layer, one drift per snowfall
│  │  │  │  ├─ heightMap.ts    # pure: settling, the angle of repose, shelter, melting, resampling
│  │  │  │  ├─ driftLayer.ts   # the cached canvas layer: snow bands, stamps, sinking
│  │  │  │  ├─ types.ts        # Ground, the internal GroundLayer the engine calls, DriftOptions, the layer
│  │  │  │  └─ __tests__/
│  │  │  ├─ pointer/           # what the cursor does: scatter() (M11)
│  │  │  │  ├─ scatter.ts      # the public factory: pushing falling flakes, scooping settled snow, the loose snow
│  │  │  │  ├─ types.ts        # Pointer, the internal PointerLayer the engine calls, ScatterOptions
│  │  │  │  └─ __tests__/
│  │  │  ├─ options/
│  │  │  │  ├─ settings.ts     # defaults, normalization, reduced motion, flake count
│  │  │  │  ├─ numbers.ts      # finiteOr(), positiveOr(), finitePositiveOr(), clamp(): repairs bad numbers
│  │  │  │  ├─ types.ts        # the public option types, with JSDoc, and the normalized Settings
│  │  │  │  └─ __tests__/
│  │  │  ├─ physics/           # pure: no DOM, unit-testable
│  │  │  │  ├─ flake.ts        # spawning flakes and rolling their look
│  │  │  │  ├─ motion.ts       # step(), step limits, gusts, sway
│  │  │  │  ├─ random.ts       # mulberry32 seeded RNG
│  │  │  │  └─ __tests__/
│  │  │  ├─ shapes/            # one file per export: dot, star, crystal, dendrite, bokeh, crystals(), text(), …
│  │  │  │  ├─ drawing.ts      # shared helpers: turned copies, hexagons, stars, tapering bars, stroke widths
│  │  │  │  ├─ stellar.ts      # draws a stellar crystal from its design, for dendrite and crystals()
│  │  │  │  ├─ constants.ts    # every shape's proportions, and the ranges crystals() picks designs from
│  │  │  │  └─ __tests__/      # pixel checks of the sprite contract, crystals(), the helpers
│  │  │  └─ __tests__/
│  │  │     ├─ index.test.ts           # the entry imports in Node without touching the DOM
│  │  │     ├─ index.browser.test.ts   # createSnow() with real frames
│  │  │     ├─ iife.dist.test.ts       # runs the <script> build in an empty node:vm context
│  │  │     ├─ es2020.dist.test.ts     # both builds parse as ES2020
│  │  │     ├─ api.test-d.ts           # type tests for the public API
│  │  │     └─ support/                # manual clock, media stubs, DOM and canvas helpers
│  │  ├─ README.md, LICENSE    # npm packs only what's inside the package folder
│  │  ├─ vitest.config.ts      # projects: unit (Node), browser (Chromium), dist (Node)
│  │  └─ tsdown.config.ts      # two builds: ESM for npm, and the minified IIFE for <script> tags
│  ├─ zima-react/             # @zimaleto/zima-react
│  │  ├─ src/
│  │  │  ├─ index.ts           # "use client", the public API and the core's re-exports
│  │  │  ├─ components/        # <Snowfall> and its layout constants
│  │  │  ├─ hooks/             # useSnowfall()
│  │  │  ├─ options/           # SnowfallOptions, the option names, isEqual(), splitProps()
│  │  │  └─ __tests__/
│  │  │  │  ├─ index.test.ts           # re-exports of the core shapes
│  │  │  │  ├─ directive.dist.test.ts  # the built entry starts with "use client"
│  │  │  │  ├─ es2020.dist.test.ts     # the build parses as ES2020
│  │  │  │  ├─ props.test-d.ts
│  │  │  │  └─ support/snowMock.ts     # the mocked core shared by the tests
│  │  ├─ README.md, LICENSE
│  │  ├─ vitest.config.ts      # projects: unit (happy-dom), dist (Node)
│  │  └─ tsdown.config.ts
│  ├─ zima-vue/               # @zimaleto/zima-vue
│  │  ├─ src/
│  │  │  ├─ index.ts           # the public API and the core's re-exports
│  │  │  ├─ components/        # <Snowfall>, its runtime prop declarations and layout constants
│  │  │  ├─ composables/       # useSnowfall()
│  │  │  ├─ options/           # SnowfallOptions, isEqual(), changedOptions(), snapshot()
│  │  │  └─ __tests__/         # re-exports, type tests, the ES2020 build check, support/snowMock.ts
│  │  ├─ README.md, LICENSE
│  │  ├─ vitest.config.ts      # projects: unit (happy-dom), with the SSR and type tests, and dist (Node)
│  │  └─ tsdown.config.ts
│  └─ zima-angular/           # @zimaleto/zima-angular
│     ├─ src/
│     │  ├─ index.ts           # the public API and the core's re-exports
│     │  ├─ components/        # <zima-snowfall>, its input types and layout constants
│     │  ├─ directives/        # [zimaSnowfall]
│     │  ├─ lifecycle/         # connectSnowfall(), which both share
│     │  ├─ options/           # SnowfallOptions, isEqual(), changedOptions(), snapshot()
│     │  └─ __tests__/         # re-exports, the build check, support/: the core mock, TestBed, server rendering
│     ├─ README.md, LICENSE
│     ├─ angular.json          # one library project, built by @angular/build:library into dist/
│     ├─ tsconfig.json         # ngc's typecheck, templates included; tsconfig.lib.json builds, tsconfig.spec.json tests
│     └─ vitest.config.ts      # Analog's plugin; projects: unit (happy-dom), ssr and dist (Node)
├─ apps/
│  └─ playground/              # Vite + React app with live option controls; the demo
│     ├─ src/
│     │  ├─ controls/          # the side panel: one file per section, and a folder for each section with several
│     │  │                     # components: performance/ with its hooks, and shapes/ with the gallery
│     │  ├─ fields/            # form fields: slider, two-thumb range and its drag, select, switch, color presets
│     │  ├─ code/              # the code for the snow on show, in React, Vue, Angular or plain JavaScript, and copying it
│     │  ├─ share/             # the share link: the hash it writes, and the zod schemas that check what it reads
│     │  ├─ stage/             # the snow for each target: page, element, own canvas
│     │  ├─ options/           # the playground's options, shapes, color presets and the presets
│     │  ├─ performance/       # the measuring code: frame meter, statistics, capacity search, baseline
│     │  └─ __tests__/         # App, the entry, and support/: fake snowfalls, a canvas stub and a simulated device
│     └─ vitest.config.ts      # one project: unit (happy-dom), for the whole app
└─ examples/
   ├─ vanilla/                 # Vite without a framework: createSnow() on a hero element
   ├─ nextjs/                  # Next.js App Router: <Snowfall> from a client component
   ├─ vue/                     # Vite with Vue: <Snowfall> in a single-file component, with a drift
   └─ angular/                 # the Angular CLI: <zima-snowfall> with a drift, reading the package's build
```

Later: `apps/docs`.

---

## 4. Tooling details

- **Node version lives in the root only.** The root `package.json` sets `engines.node: ">=26"` for contributors. Published packages run in browsers, so they don't declare a Node engine.
- **Develop against source, publish `dist`.** In the repo, each package's `exports` points to `./src/index.ts`, so the playground and tests use live source with HMR and nothing needs a watch build. `publishConfig.exports` (which pnpm swaps in at pack time) points to `dist/`. tsdown generates this pair with `exports: { devExports: true }`.
- **Public registry only.** The repo's `.npmrc` pins `registry=https://registry.npmjs.org/`, whatever the machine's global npm config says.
- **`pnpm-workspace.yaml` catalog** pins every dependency that more than one package uses: React and its types, Vue, TypeScript, Vite, Vitest with its `@vitest/*` packages, Playwright, happy-dom, Testing Library, tsdown, publint, attw, size-limit and `@types/node`. Packages refer to them as `"catalog:"`. Internal dependencies use `"workspace:^"`. The Angular packages are in it too. The named catalog `angular` holds TypeScript 6 for the Angular wrapper and its example (`"catalog:angular"`), because the Angular compiler doesn't accept 7 (§12). `packageExtensions` gives Analog's Vite plugin `typescript` as a peer, so it gets that TypeScript 6 instead of the repo's 7, which has no JS API. `allowBuilds` lists the four packages with install scripts that the Angular tools bring, all set to `false` (§12).
- **`turbo.json`** lists `tsconfig.base.json` in `globalDependencies`: every package config extends it, and Turborepo otherwise hashes only files inside a package. Tasks:
  - `build`: `dependsOn: ["^build"]`, `outputs: ["dist/**", ".next/**", "!.next/cache/**"]`
  - `typecheck`: `dependsOn: ["transit"]`, no outputs. The packages read each other's source through `exports`, so a change in the core has to invalidate the wrapper's and the playground's typecheck. An empty `transit` task with `dependsOn: ["^transit"]` adds the dependencies' files to the hash without making their typecheck run first.
  - `test`: `dependsOn: ["build"]`, `outputs: ["coverage/**"]`. Runs every Vitest project of the package (unit, browser, dist) in one run with coverage thresholds. It builds first because the `dist` tests read the built files. Core's browser project needs Chromium.
  - `test:unit`: `dependsOn: ["transit"]`, no outputs, no build. Runs only the `unit` project (Node or happy-dom, with the SSR and type tests) without thresholds: the fast local loop.
  - `size`: `dependsOn: ["build"]`
  - `dev`: `cache: false`, `persistent: true`
- **Lint isn't a Turborepo task.** `pnpm lint` runs Biome once over the whole repo, which is faster than splitting it per package and needs no cache.
- **tsdown config:** `platform: "browser"`, `publint: true`, `attw: true` (its default `esm-only` profile fits ESM-only packages). Both checks only warn by default, so `failOnWarn: true` turns any build warning into a failure, locally as in CI. The dev loop never runs tsdown, so this costs nothing while working. tsdown packs the package with the detected package manager (`pnpm pack`), so the checks see `publishConfig.exports`. The React build suppresses Rolldown's warning that bundling may drop `"use client"`: a single entry chunk keeps it, and a `dist` test checks that.
- **`biome.json`** (the rules are in CLAUDE.md): formatter with 4-space indent, line width 120, double quotes, semicolons, JSX `attributePosition: "multiline"`; import organizing on; `preset: "recommended"` plus the `react` domain; rules that enforce CLAUDE.md (`type` over `interface`, no `enum`, `import type`/`export type`, no `any`); `style/noDefaultExport` on, with an override for config files and the Next.js example's `page.tsx` and `layout.tsx`, which need a default export. Another override turns off `noUnusedImports` and `noUnusedVariables` in `.vue` files: Biome reads only their script, so names used in the template look unused. Its full Vue support is still experimental. It reads `.gitignore` and skips `.claude/`. Markdown formatting is off, because it pads every table row to the widest cell. `pnpm lint` passes `--error-on-warnings`, because some recommended rules, such as unused imports and focused tests, only warn.
- **Pre-commit hook.** husky runs `biome check --write --staged --error-on-warnings --no-errors-on-unmatched` and re-stages the fixed files. It re-stages whole files, so it refuses to run while a staged file also has unstaged changes. CI runs the same check on every file.
- **`tsconfig.base.json`:** `target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` (so the public types say where `undefined` is allowed), `isolatedDeclarations`, `verbatimModuleSyntax`, `jsx: react-jsx`, `noEmit` (tsdown does the emitting), `lib: [ES2022, DOM, DOM.Iterable]`. The packages narrow `lib` to ES2020, so TypeScript rejects built-ins their browser target lacks, such as `Array.prototype.at()` and `Object.hasOwn()`; the playground and the examples keep ES2022.
- **Editor.** `.vscode/extensions.json` is committed and recommends the Biome extension. `.vscode/settings.json` holds personal settings, so it's gitignored; M0 adds Biome as the default formatter and `importModuleSpecifierEnding: "minimal"` to the local copy.
- **`.gitignore`** also covers other personal tool settings, such as `.claude/settings.local.json`. **`.gitattributes`** checks text files out with LF endings, which Biome expects, on Windows too.
- **Browser target:** ES2020, in the build output and in the built-ins the packages call, which covers browsers from roughly 2020 on: Chrome 80, Firefox 74 and Safari 14, the first Safari with `matchMedia().addEventListener()`. No polyfills. Each package's `dist` test parses its build as ES2020 with acorn, because the minifier writes newer syntax, such as `||=`, whenever the target allows it. Lowered from ES2022 in 0.3.1 (§10). The Angular wrapper is the exception: the Angular Package Format ships ES2022, and Angular itself needs browsers with it.

### Root scripts

First setup: `nvm install` (reads `.nvmrc`); `npm install -g pnpm` if that Node has no pnpm yet, because Node 26 no longer bundles Corepack (pnpm then switches itself to the `packageManager` version); `pnpm install`; `pnpm exec playwright install chromium`.

| Command | Does |
|---|---|
| `pnpm dev` | `turbo run dev`: the dev servers of the playground and the examples |
| `pnpm playground` | the playground's dev server alone; `pnpm playground --host` opens it to the local network, for a phone |
| `pnpm build` | `turbo run build` |
| `pnpm typecheck` | `turbo run typecheck` |
| `pnpm lint` | `biome check --error-on-warnings .` |
| `pnpm lint:fix` | `biome check --write .` |
| `pnpm test` | `turbo run test --filter=./packages/* --filter=./apps/playground`: every library's full suite and the playground's unit tests, with coverage thresholds; builds first and needs Chromium |
| `pnpm test:unit` | `turbo run test:unit`: the `unit` projects only, with no browser and no build |
| `pnpm test:watch` | root `vitest` in watch mode across all projects except `dist` |
| `pnpm test:ui` | the same with `--ui` |
| `pnpm coverage` | root `vitest run --coverage` without the `dist` projects: one merged report, no thresholds |
| `pnpm size` | `turbo run size --filter=./packages/*` |
| `pnpm verify` | `pnpm lint && turbo run typecheck test build size`: the checks CI runs, in one command |
| `pnpm changeset` | records a changeset |

---

## 5. Core API (`@zimaleto/zima`)

```ts
import { createSnow, crystal, dot } from "@zimaleto/zima";

// Full-page overlay: a fixed canvas over the viewport
const snow = createSnow({ count: 200, wind: 15 });

// Inside an element (adds a canvas to it) or on your own <canvas>
const heroSnow = createSnow(heroElement, {
    density: 0.5,
    color: ["#fff", "#cfe8ff"],
    shapes: [dot, { shape: crystal, weight: 0.3 }],
});

snow.stop(); // pause; the animation starts on creation
snow.start(); // resume
snow.update({ wind: -20 }); // live change, no re-creation
snow.destroy(); // stops the loop, disconnects observers, removes the canvas it created
```

### Targets and lifecycle

```ts
function createSnow(options?: SnowOptions): Snow;
function createSnow(target: HTMLElement, options?: SnowOptions): Snow;

type Snow = {
    readonly canvas: HTMLCanvasElement;
    start(): void;
    stop(): void;
    update(options: SnowOptions): void;
    destroy(): void;
};
```

- **No target:** creates a canvas with `position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9999`, appended to `<body>`. Its styles can be changed through `snow.canvas`. A canvas is a replaced element, so `inset: 0` alone wouldn't stretch it.
- **A `<canvas>`:** draws on it and leaves its styles alone. It needs a CSS size: a canvas without one takes its size from the bitmap and would grow with the pixel ratio, so the engine pins its current width as an inline style. `destroy()` clears it and leaves its context at full opacity with no transform.
- **Any other element:** adds a canvas inside it with `position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none`. If the element is `position: static`, it gets `position: relative`, and `destroy()` restores the original value.
- **Accessibility.** Canvases the engine creates get `aria-hidden="true"`, the same as `<Snowfall>`.
- **Start and stop.** The animation starts on creation. `stop()` pauses it and keeps the last frame on screen, even before the first animated frame; `start()` resumes it. After an explicit `stop()`, the automatic visibility pause never resumes the snow on its own. Reduced motion wins over `start()` (see `reducedMotion`).
- **After `destroy()`**, every method is a no-op.

### Options

`Range = number | [min, max]`. Each flake picks a random value inside the range. `update()` merges the options it gets into the current ones. A key set to `undefined` goes back to its default, so a wrapper can drop a removed prop. The option types say so (`?: T | undefined`) and accept readonly arrays, so they work under `exactOptionalPropertyTypes` and with `as const` configs. Flakes get new sizes, speeds, opacities, colors, sway and spin only when one of those options (or `seed`, or the reduced-motion state) changes, so moving the wind slider doesn't reshuffle the snow.

| Option | Type | Default | Meaning |
|---|---|---|---|
| `count` | `number` | `150` | Number of flakes. Ignored when `density` is set. |
| `density` | `number` | — | Flakes per 100×100 px. Recomputed on resize. |
| `size` | `Range` | `[2, 5]` | Flake radius in CSS px. |
| `speed` | `Range` | `[30, 80]` | Fall speed in px/s. |
| `wind` | `number` | `0` | Constant horizontal drift in px/s. Negative means left. |
| `gust` | `number` | `0` | Amplitude of smooth wind variation over time, in px/s. |
| `sway` | `Range` | `[5, 20]` | Amplitude of each flake's horizontal wobble, in px. |
| `rotation` | `Range` | `[-90, 90]` | Spin in deg/s. `0` turns rotation off. |
| `opacity` | `Range` | `[0.6, 1]` | |
| `color` | `string \| string[]` | `"#fff"` | One color, or a list from which each flake picks one at random. |
| `shapes` | `Shape \| Array<Shape \| WeightedShape>` | `[dot]` | Shape variants, optionally weighted. |
| `ground` | `Ground` | — | What happens at the bottom of the canvas. Unset, flakes fall out of view and respawn at the top; `drift()` lets them settle into a drift (M8, §11). |
| `pointer` | `Pointer` | — | What the cursor does to the snow. Unset, nothing; `scatter()` pushes falling flakes aside and knocks settled snow loose (M11, §11). |
| `parallax` | `boolean` | `true` | Bigger flakes fall faster and are more opaque, which gives a sense of depth. |
| `fps` | `number` | `100` | Frame-rate cap. The cap allows 10% slack, so 30 fps on a 60 Hz display draws every other frame. The default draws every frame on displays up to 100 Hz and skips frames on faster ones: 60 fps at 120 Hz, 72 fps at 144 Hz. `Infinity` draws every frame. |
| `maxDpr` | `number` | `2` | Upper limit on devicePixelRatio, to protect performance. |
| `reducedMotion` | `"static" \| "reduce" \| "ignore"` | `"static"` | With `static`, the engine draws one frame and stops; it redraws that frame after a resize or `update()`, and `start()` doesn't animate it. With `reduce`, it keeps half the flakes at half the speed, with no rotation or gusts. Changes to the OS setting apply live. An unknown value falls back to `static`. |
| `pauseWhenHidden` | `boolean` | `true` | Pauses on tab hidden (`visibilitychange`) and when the canvas is off-screen (`IntersectionObserver`). |
| `seed` | `number` | — | Seeds the RNG so runs are reproducible (tests, screenshots). |

Public option names follow web-platform style (`parallax`, not `hasParallax`). The `is`/`has` prefix rule in CLAUDE.md is for internal code.

### Shapes

```ts
// Draws centered at (0, 0). `ready`, if present, holds back the shape's flakes until it resolves.
type Shape = ((context: CanvasRenderingContext2D, radius: number) => void) & { readonly ready?: Promise<unknown> };
type WeightedShape = { shape: Shape; weight: number };
```

- Built-ins are named exports, so unused ones are tree-shaken: `dot`, `star` (five points), `crystal` (six arms with branches), and since M7 `dendrite`, `bokeh` and the `crystals(count, seed?)` generator (§11).
- Helpers: `text("❄")` for emoji or glyph flakes, and `image(src)` for a bitmap flake. The same arguments always return the same shape, so calling them inline doesn't rebuild sprites.
- A custom shape is any function with the `Shape` signature.
- **Weights.** A plain shape weighs 1. Entries whose weight isn't a finite positive number are dropped; with none left, the dot is used.
- **Identity.** Shapes compare by identity, so a custom shape created anew on every call re-rolls the flakes each time. `text()` and `image()` return the same shape for the same arguments.
- **Color.** The engine sets `fillStyle` and `strokeStyle` to the flake's color before calling a shape, and shapes draw with them. `image()` ignores color, and color emoji keep their own colors.
- **Images load asynchronously.** `image()` starts loading when a snowfall first needs the picture, so calling it during server rendering is safe. Its `ready` promise holds back that shape's flakes until the picture has loaded; the engine learns about it one microtask later and redraws. A picture that fails to load rejects `ready`: the engine handles the rejection and never draws those flakes, so `drawImage()` never sees a broken image. A promise that settles either way also lets go of every engine that waited on it.
- **Web fonts.** A sprite drawn while a web font is still loading keeps the fallback glyph, so `text()` with a web font needs the font loaded first, for example with `document.fonts.load()`.

### Engine internals

- **One `requestAnimationFrame` loop** with physics based on `dt`, so speed doesn't depend on frame rate. A step covers at most 50 ms, or two frames under an `fps` cap below 40, so a stalled tab doesn't make flakes jump while a low cap keeps full speed.
- **Pure physics.** `step(flakes, dt, env)` mutates plain state and has no DOM access, so it can be unit-tested without a canvas.
- **Injectable clock (internal).** The engine factory in `engine.ts` takes its frame scheduler (`requestFrame`, `cancelFrame`; frame callbacks get the timestamp) as an extra parameter that `index.ts` doesn't expose. Tests import the factory directly and advance frames by hand, so they're deterministic and don't need fake rAF timers.
- **Flake pool.** A fixed array of plain objects. Flakes that leave the screen are respawned at the top instead of allocating new ones, so there's no GC churn. Flakes wrap horizontally when wind pushes them sideways. The pool is resized only when `count` or `density` changes, or when the canvas resizes while `density` is set. When the canvas resizes, flakes keep their place relative to it, and flakes that spawned on an empty canvas (one created while hidden) are spread over the new area.
- **Seed.** With a `seed`, the generator restarts only when the flakes are re-rolled, so the same options give the same snow, and flakes that a later `update()` adds continue the sequence instead of repeating it.
- **First frame.** Flakes start spread over the whole canvas, so the snow looks like it has been falling for a while instead of starting at the top edge.
- **Refresh.** Creation, a resize, a pixel-ratio change, `update()` and a shape getting ready all refresh the canvas, the flakes and the loop, and then draw. Resizing the bitmap clears it before the next frame would come, so drawing right away keeps the snow on screen during a resize and shows it even when it was stopped before the first frame.
- **Sprites.** Each `(shape × color)` pair is rendered once to a detached `<canvas>` element at the largest `size` × DPR, with a quarter of the radius as margin so strokes and glyphs that overshoot aren't clipped. The sprite is rounded up to whole pixels, and the shape is drawn at the radius that fills it, so flakes keep their exact size. Sprites are rebuilt whenever the flakes are re-rolled (a change to size, speed, opacity, color, sway, rotation, parallax, seed or shapes), which costs little, and when the DPR changes. Each frame then calls `drawImage` with `setTransform` (translate, rotate, scale), which is much cheaper than drawing paths for every flake.
- **Wind gusts** are a cheap smooth noise: a sum of two sines with incommensurate frequencies.
- **Resize.** A `ResizeObserver` refreshes on every report, which sets the canvas backing store to CSS size × `min(devicePixelRatio, maxDpr)`. DPR changes (another screen, browser zoom) trigger the same update.
- **Ground.** The `ground` option's `start(previous)` gives the engine a ground for the snowfall, which keeps what the previous one gathered if it's the same kind. The engine calls it at three points: `fit()` on every refresh, `settle()` after each step, and `draw()` at the start of each frame, behind the flakes. The interface is internal and can change in any release.
- **Pointer.** The `pointer` option's `start(canvas, settings)` gives the engine a pointer for the snowfall, started anew whenever the options are applied. The engine calls `move()` after each step, before the ground settles the flakes, and `stop()` before the next start and on `destroy()`. The interface is internal and can change in any release (§11).
- **SSR safety.** Nothing touches `window` or `document` when the module is imported; all DOM access happens inside `createSnow()`.

---

## 6. React wrapper (`@zimaleto/zima-react`)

```tsx
import { crystal, Snowfall, useSnowfall } from "@zimaleto/zima-react";

<Snowfall fullscreen count={200} wind={15} shapes={[crystal]} paused={isPaused} />;

// or bring your own canvas, which needs a CSS size
const canvasRef = useRef<HTMLCanvasElement>(null);
useSnowfall(canvasRef, { density: 0.5 });

return <canvas ref={canvasRef} style={{ width: "100%", height: 300 }} />;
```

- **React 19 only** (`peerDependencies.react: "^19"`), using `ref` as a prop with no `forwardRef`.
- **`"use client"`** sits at the top of `src/index.ts` and stays at the top of the build output, so it works in the Next.js App Router out of the box, from source in the workspace and from `dist` when published.
- **Lifecycle.** The instance is created in `useEffect` and destroyed in cleanup, which is safe under StrictMode's double mount. Prop changes go to `instance.update()`; the instance is never re-created on re-render. Options are compared by value first (arrays element by element, `{ shape, weight }` entries by their fields), so a new but equal `shapes={[crystal]}` or `color={["#fff", "#cfe8ff"]}` on every render doesn't rebuild sprites. Only the changed keys go to `update()`, so a new but equal `shapes` array next to a changed `wind` leaves the flakes as they are. A removed prop is passed as `undefined`, which restores its default.
- **`paused`.** `true` calls `stop()`, which keeps the last frame on screen, and `false` calls `start()`. It's applied after every render, so a snowfall created for a new target picks it up too; `start()` and `stop()` cost nothing when the state doesn't change. `useSnowfall` accepts `paused` in its options too. Reduced motion still wins (§5).
- **`ref`** points to the `<canvas>`. `useSnowfall` returns nothing in v1: its options and `paused` cover control. Its ref has to hold the element when the component mounts and keep holding the same element; to move the snow, the component that calls it remounts.
- **Props** are all core options, plus `fullscreen?: boolean` and `paused?: boolean`, plus canvas attributes (`className`, `style`, `aria-hidden` defaults to `true`). A canvas attribute that shares a name with a core option is left out: React's non-standard `color` attribute would narrow `color` to a string. `width`, `height` and `children` aren't accepted, because the engine manages the canvas size. `<Snowfall>` tells options from canvas attributes by a list of option names; a type check fails the build if the core gains an option that the list doesn't name.
  - Default layout fills the parent: `position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none`. The parent needs a `position` other than `static`.
  - `fullscreen` gives an overlay: `position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9999`, the same styles as the core overlay. `style` overrides any of these. Unlike the core overlay, it renders in place, so an ancestor with a `transform` or `filter` makes it cover that ancestor instead of the viewport; it belongs near the app root.
- **Server Components.** The entry is `"use client"`, so `text()` and `image()` have to be called in a client component, while the built-in shapes pass as props. The README and the Next.js example show this.
- **Testing apps.** jsdom has no `matchMedia`, `ResizeObserver`, `IntersectionObserver` or 2D context, so apps that render `<Snowfall>` in jsdom tests mock the package. The README says so.
- **`@zimaleto/zima` is a regular dependency** (`workspace:*`), not bundled in, at the exact version the wrapper is released with (since 0.3.2, §10). The packages are versioned together, so pinning a wrapper pins the core it was tested with. Core's shapes and types are re-exported, so users need only one package; an app that also installs the core directly gets a single copy as long as both have the same version.

The Vue wrapper (M9) follows the same rules; how it differs is in §12.

---

## 7. Package shape and release

- **ESM-only** (`"type": "module"`), `sideEffects: false`, `files: ["dist"]`, types in `exports`. `@zimaleto/zima-react` declares `@types/react` `^19` as an optional peer, because its `.d.ts` imports React's types.
- **Package metadata.** Each package has its own `README.md` and a copy of `LICENSE`, because npm packs only what's inside the package folder. `repository` (with `directory`), `homepage` and `bugs` point to the GitHub repo; npm rejects provenance when `repository.url` doesn't match the repo that publishes.
- **Core also ships `dist/zimaleto.iife.js`** for `<script>` and CDN use (unpkg, jsDelivr), exposing `window.Zimaleto`. The `unpkg` and `jsdelivr` fields in `package.json` point to it. tsdown builds it from the same entry as a second config, minified and without `Symbol.toStringTag`, and size-limit measures the file as it is (`rolldown: false`).
- **Size budgets** (size-limit, enforced in CI). A budget is never raised without the owner's approval.
  - `@zimaleto/zima`, `import { createSnow }` (includes the default `dot`): ≤ 2.55 KB brotli (raised from 2 KB in M2 and 2.5 KB in M8, see §10). It measures 2,513 B as of 2026-12-09: 2,510 B after M8, where the ground hook took 37 B, and 3 B for the ES2020 target (§4), which has no `Array.prototype.at()`. The module layout and bundler updates move it by a few bytes either way. M11's pointer hook takes 33 B more, to 2,546 B.
  - `@zimaleto/zima`, `import { createSnow, drift }`: ≤ 3.4 KB brotli. It measured 3,358 B on 2026-12-09 (3,347 B after M8), so the drift costs 845 B where it's imported. Solid stamps took it to 3,346 B, and M11 to 3,392 B: the pointer hook and the drift's `settled()`.
  - `@zimaleto/zima`, `import { createSnow, drift, scatter }`: ≤ 4.3 KB brotli, set in M11 by the owner. It measures 4,255 B, so the cursor costs 863 B where it's imported.
  - `@zimaleto/zima`, `<script>` build with every export: ≤ 5.2 KB brotli (raised from 3 KB in M7, 3.5 KB in M8 and 4.3 KB in M11, see §10). It measures 5,163 B after M11 (4,259 B on 2026-12-09, 4,266 B after M8).
  - `@zimaleto/zima-react`, `import { Snowfall }` excluding core and React: ≤ 650 B brotli (raised from 500 B in M3, see §10). It measures 622 B as of 2026-12-09: 604 B after M8, 630 B once the module layout moved the prop splitting into `splitProps()`, and 8 B less since `splitProps()` tells option names by their `true` value instead of calling `Object.hasOwn()`, which the ES2020 target lacks (§4). Re-exporting `scatter` in M11 adds 4 B, to 626 B.
  - `@zimaleto/zima-vue`, `import { Snowfall }` excluding core and Vue: ≤ 700 B brotli (raised from 650 B in M9, see §10). It measures 647 B (M9).
  - `@zimaleto/zima-angular`, `import { Snowfall }` from the FESM excluding core and `@angular/core`: ≤ 1.7 KB brotli, set in M10 by the owner. It measures 1,631 B with Angular's development metadata, which an app's production build drops: there the component is 1,095 B and the directive 675 B (§12). The `pointer` input took it to 1,660 B in M11.
- **Versioning.** Changesets in **fixed** mode for the `@zimaleto/zima*` packages while on 0.x (the private playground stays out). One version for all packages is simpler for users.
- **Publishing.** Four jobs at the end of the CI workflow on `main` release the packages, after the tests and beside the demo's deploy. They're split so that no job holds both a token that writes to GitHub and the OIDC token that stages on npm, and only the stage job builds anything:
  1. **Release plan** runs `scripts/release-plan.sh`. With changesets pending, the mode is `version`. Without changesets, a version that has no git tag yet means `stage`. Otherwise the mode is `none`, as it is for the unreleased `0.0.0`. The tag marks a staged version, because npm doesn't list it until it's approved, so the registry can't tell.
  2. **Version PR** (`version`) opens or updates the "Version Packages" PR with `changesets/action/version`, using the release app's token. `@changesets/changelog-github` writes the changelog with PR links. Changesets doesn't format it (`format: false`): its Biome call, `pnpm exec @biomejs/biome`, names the package instead of the binary and fails under pnpm, and Biome doesn't format Markdown here anyway.
  3. **Stage on npm** (`stage`) builds the packages and runs `pnpm stage publish --recursive`. pnpm packs each package, which swaps in `publishConfig.exports` and rewrites `workspace:*` into the exact version (plain `npm publish` would do neither). It authenticates through npm trusted publishing (GitHub OIDC, `id-token: write`), which adds provenance and needs no `NPM_TOKEN`. Staged publishing can't be batched, so the packages go one by one.
  4. **Tag release** runs `changeset tag` through `changesets/action/publish`, which pushes the tags and creates the GitHub releases with the release app's token.
- **Staged releases.** The trusted publisher of each package allows `npm stage publish` only. A staged version goes live when a maintainer approves it with 2FA on npmjs.com (Staged Packages) or with `npm stage approve`, so a compromised CI or GitHub account can't release on its own. The tag and the GitHub release appear at staging time, before the approval.
- **Release setup.**
  - Two GitHub Environments accept `main` only:
    - `npm` is used by the stage job. npm's trusted-publisher entries name it, so a branch that edits `ci.yml` can't stage.
    - `release` holds the release app's credentials, for the Version PR and Tag release jobs.
  - A PR opened with the default `GITHUB_TOKEN` doesn't trigger workflows, so the required checks would never run on the Version Packages PR. A GitHub App with contents and pull-requests write access opens it instead.
    - Its client ID is the `RELEASE_APP_CLIENT_ID` variable of the `release` environment, and its private key is the `RELEASE_APP_PRIVATE_KEY` secret.
    - Each job asks for only the permissions it needs. The actions push commits and tags through the GitHub API as the app, and GitHub signs them.
  - `npm trust` works only for packages that exist, so the first release starts with placeholders: a maintainer runs `pnpm build` and `pnpm stage publish --recursive` once from a local checkout. npm creates the packages with a public `0.0.0-stage` placeholder and keeps the staged build private; the maintainer rejects it.
  - Then, for each package: `npm trust github <package> --file ci.yml --repo alexeikaratai/zimaleto --env npm --allow-stage-publish` (npm 11.15 or later, with 2FA). A trust configuration expires unless it stages within 2 days, so the Version Packages PR is merged right after.
  - A manual publish, if ever needed, uses `pnpm build && pnpm -r publish`, never `npm publish`.
- **Demo.** The `deploy` job builds the playground on every push to `main`, after the tests pass, and deploys it to GitHub Pages at `https://alexeikaratai.github.io/zimaleto/` (Vite `base: "/zimaleto/"`, Pages source: GitHub Actions). The `github-pages` environment accepts deployments from `main` only. The READMEs link to it.

### Security

- **Repository.** Rulesets:
  - On `main`: changes only through PRs with green checks on an up-to-date branch, no force push or deletion, and CodeQL results without high or critical security alerts. A rule requiring signed commits was left out: it blocks PRs whose commits aren't signed, while every commit that reaches `main` is a squash merge that GitHub signs anyway.
  - On every tag: no updates or deletions.

  Other repository settings:
  - CodeQL default setup scans the TypeScript and the workflows with the extended query suite.
  - Secret scanning with push protection, Dependabot alerts and security updates, and private vulnerability reporting are on; `SECURITY.md` points reporters to the latter.
- **Actions.**
  - Only GitHub's own actions, `pnpm/action-setup` and `changesets/*` may run, each pinned to a full commit SHA, which GitHub enforces.
  - The default `GITHUB_TOKEN` is read-only and can't approve pull requests.
  - Workflow runs from forks need approval for every outside contributor.
  - Jobs that can publish or write skip the dependency cache.
- **Supply chain.** In `pnpm-workspace.yaml`:
  - Versions younger than a day aren't installed (`minimumReleaseAge`).
  - Transitive dependencies can't come from git or URLs (`blockExoticSubdeps`).
  - Install scripts run only for packages in `allowBuilds`, which is empty (`strictDepBuilds`).
  - Installing fails when a package loses the trusted publisher or provenance that its earlier versions had (`trustPolicy: no-downgrade`).
  - `overrides` moves glob and minimatch under js-beautify, which Vue Test Utils uses, to their fixed majors, because js-beautify 2.0.3 pins versions with advisories that Dependabot can't update.
  - Dependabot updates the action pins monthly.
- **Library.** No `eval`, `new Function` or HTML sinks, so it runs under a strict CSP. `<Snowfall>` doesn't accept `children` or `dangerouslySetInnerHTML`.
- **Residual risk.** The release app can write to the repo. If a dependency of the Version PR or Tag release jobs were compromised, it could open and merge a PR that passes the checks, because a lone owner can't be required to approve their own PRs. npm releases would still need the owner's 2FA approval.

---

## 8. Testing (Vitest)

Vitest is the only test runner. Each package has its own `vitest.config.ts`. Test style (`describe` + `test`, Arrange → Act → Assert, one behavior per test) is in CLAUDE.md.

- **CI:** `turbo run test` runs each library's full suite (every project, coverage and thresholds). Locally, Turborepo caches the result per package.
- **Locally:** `pnpm test:unit` is the fast loop without a browser. The root `vitest.config.ts` lists all packages under `test.projects`, which gives one watch session (and `--ui`) across the repo, plus a merged coverage report. The commands are in §4 (Root scripts).
- **Project names** are short: `unit`, `browser`, `dist`. The root config namespaces them by package (`@zimaleto/zima (unit)`), which keeps them unique, so root filters look like `--project '!*(dist)'`.

### File conventions

Tests live in a `__tests__/` folder in the module they test, one file per topic, each under about 300 lines. Shared helpers live in `src/__tests__/support/`.

| Pattern | Runs in | Used for |
|---|---|---|
| `__tests__/*.test.ts(x)` | Node (core) or happy-dom (react, vue, playground) | unit tests, the bulk of the suite |
| `__tests__/*.browser.test.ts` | real Chromium via `@vitest/browser-playwright` | anything that needs a real canvas, observers or rAF |
| `__tests__/*.ssr.test.ts(x)` | Node (`// @vitest-environment node`) | server rendering |
| `__tests__/*.test-d.ts` | Vitest typecheck (`expectTypeOf`) | types of the public API |
| `__tests__/*.dist.test.ts` | Node, after `build` (the `dist` project) | checks of the built files |

### `@zimaleto/zima`: unit tests (Node)

- **`step()` physics**
  - Flakes fall by `speed × dt`.
  - `wind` and `gust` shift x.
  - Sway stays within its amplitude.
  - Rotation advances by `spin × dt`.
  - One 32 ms step ≈ two 16 ms steps (frame-rate independence).
  - A frame steps at most 50 ms, or two frames under a low `fps` cap.
- **Recycling**
  - A flake that leaves the bottom respawns at the top.
  - Flakes wrap horizontally under strong wind in both directions.
  - Pool size stays constant.
- **First frame:** initial positions cover the whole canvas height, not just the top edge.
- **Options**
  - Defaults are applied.
  - Both `number` and `[min, max]` ranges work.
  - Bad input (negative count, min > max) is normalized.
  - `density` converts to a count based on area.
  - `parallax` maps size to speed and opacity monotonically.
  - `color` accepts a string or a list; with a fixed seed, every flake's color comes from the list.
  - `reducedMotion: "reduce"` halves count and speed and turns off rotation and gusts; an unknown mode falls back to `"static"`.
  - Shape weights that aren't finite and positive are dropped.
  - Merging an `undefined` value restores the default.
- **RNG**
  - The same `seed` gives an identical sequence.
  - Values fall in [0, 1).
- **Shapes:** with a fixed seed, weighted selection follows the weights.
- **`crystals()`:** it returns `count` shapes, the same array for the same arguments and other shapes for another seed, and a count outside 1–32 or not whole is rounded and clamped. Seeds with the same whole part share an array. Its designs are the same for the same seed, differ for another one, stay within their ranges, and vary the branch pairs and the ring around the center.
- **Height map:** a flake settles where it's drawn and reports each band it adds; it slides down from a peak; bigger flakes bring more snow; neighbors stay within the angle of repose; no column passes the depth; the part of a flake beside the canvas is ignored; shelter stays within 45–100% and changes slowly; melting lowers every column down to zero; resampling keeps the profile both ways, cuts to a smaller depth, and copes with a map that had no width. Cutting scoops each column down to the circle's lowest point over it and a pixel deeper, leaves a column the circle only touches or that is already lower, reports each column it lowered, stops at the ground, and ignores the part of the circle beside the canvas.
- **`drift()`:** the defaults, invalid depth and melt normalized, equal plain data for equal options, and no DOM needed to call it.
- **`scatter()`:** the default radius, an invalid radius normalized, equal plain data for equal options, and no DOM needed to call it.
- **Entry:** importing `src/index.ts` in Node, with no `window` or `document`, doesn't throw.

### `@zimaleto/zima`: browser tests (Chromium)

- **Creation**
  - `createSnow` works on a canvas and on a container.
  - With a container, it creates its own canvas and removes it on `destroy()`.
  - A `position: static` container becomes `relative` and gets its original value back on `destroy()`.
  - With no target, it appends a fixed full-viewport canvas to `<body>` and removes it on `destroy()`.
  - Canvases it creates have `aria-hidden="true"`.
- **Drawing:** after a few frames the canvas has non-transparent pixels. With `count: 0` it stays empty. A snowfall stopped before its first frame still shows, and a flake is drawn at its full size.
- **Resize:** when the container size changes, the backing store becomes CSS size × `min(dpr, maxDpr)`. With `density` set, the flake count follows the new area. The snow stays on screen while the container resizes, and the flakes spread over a container that was hidden or has grown. A canvas target without a CSS size doesn't grow on a dense screen.
- **Lifecycle**
  - The animation runs right after creation.
  - No frames are drawn after `stop()` or `destroy()`.
  - After an explicit `stop()`, hiding and showing the tab doesn't restart the loop.
  - Observers are disconnected.
  - Calling `destroy()` twice is safe, and other methods called after it do nothing.
  - After `destroy()`, a canvas target is cleared and its context is back at full opacity, and changes to reduced motion or the pixel ratio no longer draw on it.
- **Frame timing:** with frames every 16 ms and `fps: 30`, every other frame draws. By default, 60 Hz and 100 Hz frames all draw and 120 Hz and 144 Hz frames every other one, while `fps: Infinity` draws every frame. A low cap keeps the full fall speed, and a stalled frame moves the flakes by at most 50 ms.
- **`pauseWhenHidden`:** the loop pauses when the canvas scrolls off-screen; with `false` it keeps running.
- **`reducedMotion`** (with `matchMedia` stubbed to `reduce`)
  - `"static"` draws exactly one frame, redraws it after a resize, and `start()` doesn't animate it.
  - `"ignore"` keeps animating.
  - A live change of the media query is picked up.
- **`update()`:** changing `color`, `shapes` or the largest `size` rebuilds sprites; changing `wind` doesn't. With a seed, flakes that `update()` adds get places of their own instead of copying the first ones.
- **`image()`:** flakes with an image shape appear only after the image has loaded, and a picture that fails to load rejects `ready`. A shape whose `ready` rejects is never drawn and causes no unhandled rejection.
- **Drift** (`drift.browser.test.ts`, fast seeded snow on the manual clock)
  - It builds an opaque layer at the bottom and stays below its depth. Faint flakes settle into snow as solid as opaque ones make, and a flake rests on the snow it hit (`stamp.test.ts`).
  - It doesn't grow while stopped, disappears with `update({ ground: undefined })`, keeps its snow when a new `drift()` changes the depth, and is cut down to a smaller one.
  - It melts away once the snow stops, stays solid while it melts under falling snow, stays at the bottom when the canvas grows taller, stretches with a wider one, and is redrawn at a new pixel ratio.
  - It stays still under `static` reduced motion, gives each snowfall its own drift when they share a value, gathers snow without stamps from shapes that aren't ready, copes with a canvas that has no width, and leaves a canvas target clear after `destroy()`.
- **Cursor** (`pointer/__tests__/`, a `scatter()` started over a canvas at the top left of the viewport, stepped by hand, with `pointermove` events on `window`)
  - Pushing: a flake near the path moves away from it, one on the path goes along with the cursor, one beyond the reach stays put, and the push fades until the flake falls on its own. A jump faster than 8,000 px/s, a pointer that stays still, a ground without settled snow and a stopped pointer push or dig nothing.
  - Digging into a drift: the path is scooped and the picture above the scoop cleared, also for snow of a see-through color, the snow knocked loose flies up as one flake per flake's worth of snow, at most 160 at a time, and the cursor doesn't push it back down. Loose snow leaves the snowfall once the ground takes it back or the pointer stops, and loose snow trimmed away elsewhere is forgotten.
  - In a snowfall: the cursor pushes the falling snow aside, stops once `update()` takes the pointer away, stops following the pointer on `destroy()`, and stays off under reduced motion unless `reducedMotion` is `"ignore"`.
- **Shapes and the sprite contract** (pixel checks on sprites rendered at a 40 px radius, not screenshots)
  - Every built-in shape, and each of `crystals(32)`, draws inside 1.25 radii, so the sprite's border stays transparent.
  - Each built-in shape covers its expected share of its circle, worked out from the geometry where it's simple, and the generated crystals are neither wisps nor blobs.
  - Every shape but the star matches itself turned by 180° and mirrored across the horizontal axis, within 2% for anti-aliasing.
  - `bokeh` is opaque at the center, fades towards the edge, and keeps its halo when a custom shape draws over it. A stellar crystal narrows its arms towards the tip, draws a ring around the center only when its design has one, and keeps the ring at least a pixel wide.
  - The crystals of a set all differ, a larger set starts with the crystals of a smaller one, and another seed draws other crystals.
  - The shared helpers turn copies evenly and leave the context as it was, put hexagon corners, star tips and the ends of a tapering bar where expected, and keep lines at least a pixel wide.

### `@zimaleto/zima-react`: happy-dom + Testing Library

Core is mocked with `vi.mock` (one shared mock in `__tests__/support/snowMock.ts`), except in the SSR test, which renders with the real core, and the re-export test. The mock keeps state (`isRunning`, `isDestroyed`), so tests check what a snowfall would do rather than count calls. Calls to `update()` are compared with `toStrictEqual`, because `toEqual` ignores keys set to `undefined`.

- **Instance lifecycle**
  - `<Snowfall>` creates exactly one instance on mount and destroys it on unmount.
  - Under `<StrictMode>`, exactly one live instance remains after the double effect, and prop changes and `paused` reach it.
- **Prop changes**
  - They call `instance.update()` with the new options and never re-create the instance.
  - A new but equal `shapes` array, `{ shape, weight }` entries included, doesn't call `update()`.
  - A removed prop is sent as `undefined`.
- **`paused`:** toggling it pauses and resumes the same instance, and a snowfall moved to a new target stays paused.
- **Layout and attributes**
  - `fullscreen` applies fixed overlay styles; the default fills the parent.
  - `aria-hidden="true"` is set, and `aria-hidden={false}` turns it off.
  - `className` and `style` pass through, and `ref` reaches the `<canvas>`.
- **`useSnowfall(ref)`:** works with a canvas the user owns. A `null` ref is a no-op.
- **SSR:** `renderToString(<Snowfall />)` returns a `<canvas>` and never touches `window`. This lives in the `*.ssr.test.tsx` file.
- **`isEqual`:** arrays and `{ shape, weight }` entries compare by content, functions by identity, and two `drift()` or `scatter()` calls with the same options are equal.

### `@zimaleto/zima-vue`: happy-dom + Vue Test Utils

The core is mocked with the same stateful mock as in React, except in the SSR tests. Vue Test Utils mounts the components, and the tests wait for the flush after mounting, because the snowfall starts once Vue fills the template ref.

- **Lifecycle:** `<Snowfall>` creates one snowfall on its own canvas, paused from the start when `paused` is set, and destroys it on unmount.
- **Props in a template:** a bare boolean attribute is `true`, an absent boolean option stays `undefined`, and kebab-case names work.
- **Prop changes:** only changed props go to `update()`. New but equal arrays and weighted shapes don't call it, a removed prop goes as `undefined`, and `paused` or `fullscreen` alone don't call it. `paused` pauses and resumes the same snowfall.
- **Canvas:** both layouts, `style` overriding them, `aria-hidden` and turning it off, `class` and other attributes passing through, no options on the element, and the canvas as `$el`.
- **`useSnowfall()`:** a template ref, an element, a getter, a ref and a reactive object. An empty target does nothing; the snow moves to a new element and stays paused there, and stops when the element goes away or the component unmounts. An array edited in place, in a reactive object or in a prop, reaches `update()`; the core gets a copy of the options; and a new element gets the options that changed with it.
- **SSR:** `renderToString()` with the real core gives the canvas, also with shapes, a drift and a scatter made on the server.
- **`isEqual()`, `changedOptions()` and `snapshot()`:** the React wrapper's cases, and an option set to `undefined` counts as left out. A snapshot copies arrays and plain objects, `drift()` and `scatter()` values included, and keeps functions and other objects as they are.

### `@zimaleto/zima-angular`: happy-dom + TestBed

Analog's Vite plugin compiles the components ahead of time, so signal inputs work, and `ngc` type-checks the test templates. TestBed runs zoneless and resets after each test. The core is mocked with the same stateful mock, except in the SSR tests. The tests wait with `whenStable()`, because the snowfall starts after the first render.

- **`connectSnowfall()`:** nothing before the first render; then one snowfall on the host with the latest options and without `paused`, paused from the start when set; a copy for the core; only changed options to `update()`, `undefined` for a removed one, nothing for new but equal arrays, and an array edited in place once it's passed again; `paused` pauses and resumes; the host's destruction destroys it, also before the first render; and every call into the core runs outside Angular's zone.
- **`<zima-snowfall>`:** the layer's layout, `aria-hidden`, the snow inside it, `fullscreen` as a bare attribute and bound, `class` and a static `style` winning over the layout, every input reaching the core, unset ones left `undefined`, flags from bare attributes and from the string `"false"`, `paused`, and a changed input going to `update()`.
- **`zimaSnowfall`:** the element it's on, its options, a bare attribute meaning the defaults, `paused` in the options, and changed options going to `update()`.
- **SSR:** `renderApplication()` with the real core gives the empty layer and leaves the directive's canvas as it is, also with shapes, a drift and a scatter made on the server.
- **`isEqual()`, `changedOptions()` and `snapshot()`:** the Vue wrapper's cases.

### Playground: unit tests (happy-dom)

The whole playground is tested, components included. The numbers of the performance baseline (§11) decide engine changes, so the measuring code in `src/performance/` is tested in detail, and so is the logic in `src/options/` that turns the panel's state into snow options:

- **Frame statistics:** the frame rate, the median and 95th-percentile intervals by nearest rank, a dropped frame, the snow's work per frame, and too few frames to measure.
- **Frame meter** (a stubbed `requestAnimationFrame` and clock): it reads only the frames of the window, times the page's frame callbacks, keeps a bounded history, and puts `requestAnimationFrame` back.
- **Measurements** (fake timers): a reading comes after the settle time and the window, and an abort rejects with its reason, also one that came first.
- **Capacity search** (a simulated device): it measures the display's rate without flakes, finds the capacity to within 10% or 25 flakes, stops at its ceiling, and counts a frame rate under 95% of the display's as dropping.
- **Baseline:** the capacity at pixel ratios 1 and 2, then 150, 1,000 and 5,000 flakes at ratio 2.
- **Options:** shapes with a weight of 0 are left out, the generated crystals share their weight, the gallery labels every shape once, the playground's own fields stay out of the snow options, and the drift and cursor fields become a `drift()` ground and a `scatter()` pointer only while each is on.
- **Components** (Testing Library): every field reports its value, every section turns its controls into the right option changes, and the sections fold under their titles. The two-thumb range is dragged on a stubbed slider box: a press moves the nearer thumb, the drag keeps that thumb, and when both thumbs meet its direction picks one. `<Snowfall>` and `useSnowfall()` are replaced by fakes that record what they get, since the wrapper has tests of its own and happy-dom has no canvas; the shape gallery draws on a stubbed 2D context.
- **Code and link:** the code lists only the options that differ from the defaults, in a fixed order, with the imports they use, for each target in React, Vue, Angular and plain JavaScript. A link carries only the changed options and gives back the state it was made from; a value outside the panel's bounds, one that isn't JSON or a target it doesn't know keeps its default, and the good values of a partly broken link still count. Copying reports success, a refusal, and clears its status.
- **Hooks** (fake timers): the frame meter refreshes its statistics twice a second while active and clears them when it stops; the baseline run reports its progress, ends with the baseline, puts the pixel-ratio limit back, and stops when asked, when the tab is hidden, when the snow is paused, and on unmount.

### Build checks (`*.dist.test.ts`)

- **Core:** running `dist/zimaleto.iife.js` in a bare `node:vm` context doesn't touch the DOM, and it puts `createSnow`, every shape, `drift` and `scatter` on `Zimaleto`.
- **React (M3):** the built entry file starts with `"use client"`.
- **Every package (0.3.1):** each built file parses as ES2020 with acorn: the ESM entry as a module, the core's `<script>` build as a script. The Angular wrapper ships ES2022 and has no such check.
- **Angular (M10):** the FESM declares the component and the directive with partial declarations for the app's linker, and holds no fully compiled definitions, which would tie the build to one Angular version.

### Type tests

- `Range` accepts `number` and `[number, number]`, and rejects `[number]`.
- Custom functions that match `Shape` are accepted.
- `crystals()` takes a count and an optional seed and returns a read-only array, which `shapes` accepts as it is or spread among other shapes.
- `ground` accepts `drift()` and rejects plain options; `drift()` takes optional `depth` and `melt` and returns a `Ground`.
- `pointer` accepts `scatter()` and rejects plain options; `scatter()` takes an optional `radius` and returns a `Pointer`.
- `color` accepts a string and a string array.
- `<Snowfall>` props are core options plus `fullscreen`, `paused` and canvas attributes. Unknown props, `width`, `height` and `children` are type errors, and `color` accepts a list.
- The Vue `<Snowfall>`'s `$props` follow `SnowfallProps` and reject an option of the wrong type. `useSnowfall()` takes a template ref, a getter or an element, and options as an object, a ref or a getter.

### Coverage

- Provider is `@vitest/coverage-v8`, which also works in Chromium browser mode. Reporters: `text` and `lcov`. Only `src/` counts, so the `dist` tests don't skew it.
- Thresholds are checked by each package's `test` task. It runs all of the package's projects in one Vitest run, so the engine (covered by browser tests) and the physics (covered by unit tests) count together. Every package and the whole playground is held at 100% statements, branches, functions and lines.

### CI

One workflow, `ci.yml`, runs its jobs in a strict order. Each job is a separate check on the PR and starts only after the previous one passes; on `main` the demo and the release both start once the tests pass:

1. **Lint:** `pnpm lint`
2. **Typecheck:** `pnpm typecheck`
3. **Build and size:** `pnpm build`, then `pnpm size`
4. **Test:** installs Chromium (cached by Playwright version), runs `pnpm test` and uploads the coverage reports
5. **Deploy demo** (`main` only): builds the playground and deploys it to GitHub Pages, with `pages: write` and `id-token: write`
6. **Release plan**, then **Version PR**, or **Stage on npm** followed by **Tag release** (`main` only): see §7. They don't wait for the demo, so a failed Pages deploy can't hold back a release.

A composite action, `.github/actions/setup`, installs pnpm, Node from `.nvmrc` and the dependencies for every job. Every action is pinned to a commit SHA with a version comment, because the deploy job can mint an OIDC token, and Dependabot updates the pins in one grouped PR a month (directories `/` and `/.github/actions/*`). Every job times out after 10 minutes, and checkouts don't keep the token (`persist-credentials: false`). When tests fail, the job uploads the browser tests' failure screenshots from `packages/*/.vitest/`. A new push to a pull request cancels its older run. A run on `main` that has started always finishes, because its last jobs deploy and release; a newer push only replaces one that is still queued.

### Rules

The test rules are in CLAUDE.md: a failing test before every fix, no wall-clock time or `Math.random` (tests use `seed` and the injectable clock, §5), and 100% coverage. The playground is for manual tuning and measuring; it doesn't replace the libraries' tests.

### Confirmed in M0

- **Vitest typecheck with TypeScript 7.** Vitest runs TS 7's `tsc` binary and reads its output; type tests pass and fail as expected.
- **publint and attw check the packed package.** They report on `publishConfig.exports` (what pnpm publishes), and with `CI=true` a deliberate packaging error fails `pnpm build`. Turborepo passes `CI` through to tasks.
- **Coverage thresholds** fail the run when code is left uncovered, and `tsc` reports missing explicit types under `isolatedDeclarations`.

### Optional, after M2

- **Screenshot regression.** Vitest 5 browser mode has `toMatchScreenshot`, and a fixed `seed` plus the clock make frames deterministic. Canvas anti-aliasing differs between macOS and Linux, so baselines would come from CI only.

---

## 9. Milestones

**Workflow.** Each milestone is one branch (`m0-scaffold`, `m1-core` and so on up to `m9-vue`) and one pull request into `main`, squash-merged so it lands as one commit titled with the PR title. A milestone is done when its features are implemented, covered by Vitest tests (§8), CI is green, and the owner has reviewed and merged the PR. Work stops after each milestone until then.

- **M0 · Scaffold.** Workspace, Turborepo, root scripts (§4), Biome (configured per CLAUDE.md), husky pre-commit, tsconfig, `.gitignore`, `.vscode/extensions.json`, `LICENSE` (MIT, `alexeikaratai`) in the root and in each package, README stubs, and empty `zima`, `zima-react` and `playground` that build and pass publint/attw. Test setup is included:
  - Vitest configs (the per-package projects from §8, plus the root `projects` config)
  - one smoke test per Vitest project
  - coverage thresholds
  - size-limit with the ESM budgets from §7, so `pnpm verify` guards size from the first commit
  - Playwright Chromium in CI
  - the TS 7 typecheck check
- **M1 · Core MVP.** Engine loop, the `dot` shape, all three targets (none for the page overlay, a canvas, a container), start on creation, count/density, size, speed, wind/gust, sway, rotation, opacity, color lists, parallax, `fps` cap, `seed`, resize and DPR handling, visibility pause, reduced motion, `update()`, `destroy()`. The playground gets live controls that drive `createSnow` directly. Tests: the core unit and browser suites from §8.
- **M2 · Shapes.** `star`, `crystal`, `text()`, `image()` with async loading, custom `Shape`, weighted mix, sprite cache. The `shapes` option and the sprite cache took `createSnow` from 1.99 KB to 2.31 KB, so the owner raised its budget to 2.5 KB. Tests: shape selection, sprite rebuild on `update()`, image loading, and type tests for `Shape`.
- **M3 · React.** `<Snowfall>` (with `fullscreen` and `paused`), `useSnowfall`, `"use client"`; the playground switches to `<Snowfall>`. Tests: the React, SSR, type and `dist` tests from §8.
- **M4 · Polish.** IIFE build with its smoke test and 3 KB budget, the `deploy` job for the GitHub Pages demo, README for each package, and examples in `examples/`: Vite without a framework (`createSnow()`) and the Next.js App Router. The examples build in CI with the rest of the workspace. `next build` in Next.js 16.4 type-checks with TypeScript 7, so the example needs no TypeScript 6 catalog.
  - The page overlay appends to `<body>`, so the README tells `<script>` users to load the build at the end of `<body>` or wait for `DOMContentLoaded`.
  - Next.js needs default exports in `page.tsx` and `layout.tsx`, so CLAUDE.md's named-export rule and the Biome override widen to cover them.
  - The READMEs cover the notes from §6: a canvas needs a CSS size, `text()` and `image()` belong in client components, and apps mock the package in jsdom tests.
- **M5 · Release 0.1.0.** The `release` job with staged publishing, the release app and the `npm` environment, placeholder packages and trusted publishing (§7), and the first changeset release, `0.1.0`. The npm org already exists. Released on 2026-11-11.
- **M6 · Performance baseline.** A Performance section in the playground with live frame statistics, a stress test and a baseline run; baseline numbers on the owner's devices (§11). The numbers justified one engine change: `fps` defaults to 100, so 120 Hz and faster displays skip frames (§10). No new public API. Released in 0.1.1 on 2026-11-17.
- **M7 · More snowflakes.** `dendrite`, `bokeh` and the `crystals()` generator in the core, a shape gallery and a preset for the detailed shapes in the playground, and a larger budget for the script build: it measures 3,395 B, under a budget of 3.5 KB (§11). After a first draft the owner dropped `plate`, `needle` and `sparkle` (§10). `import { createSnow }` doesn't grow.
- **M8 · Snow drifts.** The `ground` option and `drift({ depth, melt })`: flakes that reach the bottom settle into a drift of snow that builds up in gentle mounds (§11). A Drift section in the playground, and the vanilla example lets snow pile up on its hero. `import { createSnow }` grows by 37 B to 2,510 B, and the script build measures 4,266 B under 4.3 KB. M7 and M8 were released together in 0.2.0 on 2026-11-22.
- **Playground rework (after M8, no release).** The panel's sections fold, each range is one slider with two thumbs, and on/off fields are switches. Below the snow, the playground shows the code for the current setup and copies it or a share link, whose values pass zod schemas (§10). Merged on 2026-11-30.
- **M9 · Vue.** `@zimaleto/zima-vue`: `<Snowfall>` and `useSnowfall()` in plain TypeScript, so the package stays on TypeScript 7; a Vue example, and a Vue tab in the playground's code view (§12).
- **M10 · Angular.** `@zimaleto/zima-angular`: `<zima-snowfall>` and a directive for your own canvas, built with the Angular CLI's library builder on TypeScript 6 after a spike; an Angular example, and an Angular tab in the playground's code view (§12).
- **M11 · Cursor.** The `pointer` option and `scatter({ radius })`: the cursor pushes falling flakes aside and knocks a drift's snow loose, which flies up and settles again further on (§11). A Cursor section in the playground, and the vanilla example stirs its hero. `import { createSnow }` grows by 33 B to 2,546 B, `import { createSnow, drift, scatter }` measures 4,255 B under a new 4.3 KB budget, and the script build 5,163 B under 5.2 KB.
- **Later.**
  - Snow caps on page elements (M12), a docs site, and the backlog (§1).

---

## 10. Decisions

Decided on 2026-11-07 unless a row gives another date.

| Topic | Decision |
|---|---|
| Name | **zimaleto** is the umbrella: npm org, repo, folder, README, CDN global `Zimaleto`. The npm org name `zima` was unavailable. Packages keep the **zima** name: `@zimaleto/zima` is the core, and wrappers are `@zimaleto/zima-<framework>`. |
| npm | Org `zimaleto` (owner `alex.karatai`). Packages: `@zimaleto/zima`, `@zimaleto/zima-react`, later `@zimaleto/zima-vue` and `@zimaleto/zima-angular`. |
| Architecture | Framework-agnostic core with zero dependencies, and one wrapper package per framework (React now, Vue and Angular later), each with its own framework peer range. |
| Git hosting | Public GitHub repo [alexeikaratai/zimaleto](https://github.com/alexeikaratai/zimaleto). It has to be public for npm provenance. |
| Git workflow | One branch and one PR per milestone. The owner reviews and merges, and work stops after each milestone. |
| AI attribution | None: no co-author trailers in commits, no "generated with" lines in PRs, no AI annotations in code. |
| License | MIT, copyright `alexeikaratai` |
| Dependencies | Latest versions from the public npm registry; never copied from other projects. |
| Build | tsdown for packages (the successor of tsup, built on Rolldown like Vite 8); Vite for the playground and examples. |
| Code style | Biome only (no Prettier, no ESLint): 4 spaces, 120 columns, double quotes, semicolons. Full rules in CLAUDE.md. |
| Page overlay without React | `createSnow()` with no element creates a fixed full-viewport canvas. |
| Start | `createSnow()` starts the animation; `stop()` and `start()` pause and resume it. |
| Colors | `color` takes one color or a list. |
| React `paused` | `<Snowfall paused>` and `useSnowfall`'s `paused` option stop and resume the snow. |
| Demo | The playground is deployed to GitHub Pages from `main`. |
| Public option names | Web-platform style without `is`/`has` prefixes: `parallax`, `fullscreen`, `paused`. |
| `reducedMotion` default | `"static"`: draw one frame, then stop. |
| `<Snowfall>` layout | Fills its parent by default; the `fullscreen` prop turns it into a fixed overlay. |
| Node | 26 LTS via nvm (`.nvmrc`) |
| Tests | Vitest only (§8), in `__tests__/` folders |
| CI pipeline (2026-11-08) | One workflow with jobs in a strict order: lint → typecheck → build and size → test, then on `main` deploy → release (M5). Since 2026-11-28 the release runs beside the deploy (Release beside the demo). |
| React size budget (2026-11-08) | `import { Snowfall }` may take up to 650 B brotli instead of 500 B, measured like the core's `import { createSnow }`. Comparing options by value, telling options from canvas attributes, forwarding `ref` and the layout styles need about 590 B. |
| Core size budget (2026-11-08) | `import { createSnow }` may take up to 2.5 KB brotli instead of 2 KB. The weighted `shapes` option, the sprite cache and image loading add about 300 B, and the M1 engine alone already filled 2 KB. |
| Code structure (2026-11-08) | Source is grouped into module folders: `engine/`, `options/`, `physics/` and `shapes/` in the core, features in the playground. Files stay under about 300 lines, and tests sit in each module's `__tests__/`, one file per topic. Constants first lived next to the code that used them; since 2026-11-20 they live in each module's `constants.ts` (Module layout). |
| Paused snow (2026-11-08) | `stop()` and `paused` freeze the snow and keep the last frame on screen at any point, including before the first frame. |
| Warnings and coverage (2026-11-08) | Lint (`--error-on-warnings`) and the build (`failOnWarn: true`) fail on warnings locally too, so `pnpm verify` matches CI. Coverage thresholds are 100% on all four metrics in both packages. |
| Repo protection (2026-11-08) | A ruleset on `main`: changes only through PRs, merged only when Lint, Typecheck, Build and size and Test pass on an up-to-date branch; no force push, deletion or bypass, admins included. Squash merge only, with linear history; branches are deleted after merge. Dependabot alerts and security updates, secret scanning with push protection, and private vulnerability reporting are on. |
| Action pins (2026-11-09) | Every action is pinned to a commit SHA with a version comment before any job gets `id-token: write`; Dependabot updates the pins monthly in one grouped PR. |
| Demo deploy (2026-11-09) | GitHub Pages with GitHub Actions as the source. The `deploy` job runs on `main` after Test, in the `github-pages` environment, which accepts `main` only. |
| Staged releases (2026-11-09) | CI stages each release through npm trusted publishing, and it goes live only after the owner approves it with 2FA on npmjs.com. |
| First publish (2026-11-09) | The packages start as `0.0.0-stage` placeholders staged once from a local checkout, so trusted publishing can be set up before `0.1.0` and `0.1.0` comes from CI with provenance. |
| Security hardening (2026-11-09) | After a security audit, the release runs as four least-privilege jobs, and privileged jobs skip the cache. Actions are restricted to an allowlist with enforced SHA pins, and outside contributors' fork PRs need approval. CodeQL is required on `main`, and tags are protected. pnpm refuses trust downgrades. `SECURITY.md` explains how to report. |
| Roadmap (2026-11-11) | After 0.1.0: a performance baseline (M6), more snowflakes (M7) and snow drifts (M8). The Vue and Angular wrappers, snow on page elements and effects beyond snow come later. |
| Shapes home (2026-11-11) | New shapes are named exports of `@zimaleto/zima`, not a separate package or a subpath. Tree-shaking keeps `createSnow` unchanged however many there are, and fixed versioning would release a separate package in lockstep anyway. The React wrapper's re-export lets Server Components pass them as props, and `crystals()` reuses the core's RNG. |
| Script build budget (2026-11-11) | The `<script>` build keeps every export in one file. Its budget rises in M7 and M8 to the measured size plus a small margin, about 3.6 KB and 4.2 KB, and each PR states the exact number. M7 measured 3,395 B, so the budget is 3.5 KB. |
| Core budget for drifts (2026-11-11) | The drift's hook in the engine may take `import { createSnow }` up to 2.6 KB, after first trying to win the bytes back elsewhere in the engine. The drift itself counts only where it's imported. |
| Playground tests (2026-11-14) | The playground's measuring code (`src/performance/`) has Node unit tests held at 100% coverage, because the baseline's numbers decide engine changes. Since M7 the options logic (`src/options/`, without the presets, which are only data) is held to the same, because it splits the crystals' weight. Its components stay without tests. `pnpm test` runs them with the libraries' suites. Since 2026-11-20 the whole playground is tested in happy-dom (Playground coverage). |
| Default frame rate (2026-11-15) | `fps` defaults to 100 instead of no cap. With the 10% slack, displays up to 110 Hz draw every frame and faster ones skip frames: 60 fps at 120 Hz, 72 fps at 144 Hz. On the MacBook's 120 Hz display, Chrome spent 16% of a core on the default snow at 120 fps and 10% at 60 fps. `Infinity` draws every frame. A default of 60 was rejected: the cap would give 48 fps at 144 Hz, 45 at 90 Hz and 37.5 at 75 Hz. |
| M7 shape set (2026-11-17) | After the first draft, the owner kept `dendrite`, `crystals()` and `bokeh` and dropped `plate`, `needle` and `sparkle`, which didn't read as snow. Crystals are drawn delicate, like real ones: arms narrow towards the tip, side branches are thinner than the arm, and nothing sits on the tips. |
| Drift look (2026-11-18) | The drift starts empty and builds up. Its body is filled in the snow's first color, because bands in each flake's color made a mosaic of stripes, and the flakes that land are stamped on top in their own colors and shapes. A slow shelter profile shapes it into gentle mounds instead of a flat band. The owner chose the empty start. |
| Drift budgets (2026-11-18) | `import { createSnow }` may take up to 2.55 KB, within the 2.6 KB allowed for the hook. The script build's budget is 4.3 KB, approved by the owner over the planned 4.2 KB. The drift has its own entry, `import { createSnow, drift }`, at 3.4 KB. |
| Module layout (2026-11-20) | Every module folder has an `index.ts` that is its surface for other modules, a `types.ts` and a `constants.ts` once it has types or constants (no empty files), and its code in files of their own; a component's props type stays in the component's file. Code in another module imports through the barrel, files in the same module import each other directly, and a subfolder counts as part of its parent module, which imports it through its barrel. The React wrapper has `components/`, `hooks/` and `options/`. The core's option defaults stay inline in `normalizeOptions()`: they're its one table, and array constants cost bytes in every bundle. The builds bundle into one file, so barrels cost nothing, but the new declaration order moves brotli by a few bytes either way (§7), and `splitProps()` took 26 B of the React wrapper. |
| Playground coverage (2026-11-20) | The whole playground is held at 100%, components and hooks included: Testing Library in happy-dom, fakes for `<Snowfall>` and `useSnowfall()`, a stubbed 2D context for the shape gallery, and fake timers for the hooks. Before, only the measuring code and the options logic were covered. |
| Release beside the demo (2026-11-28) | The release jobs start once the tests pass instead of after the demo's deploy. On 2026-11-22 a GitHub Pages hiccup failed the deploy and held back 0.2.0 until the run was repeated; a re-run also fails while the earlier attempt's `github-pages` artifact exists, so it has to be deleted first. |
| Playground panel (2026-11-28) | The panel keeps native form elements, styled to one look: they're accessible and work with the keyboard as they are, and the tests drive them directly. Sections fold as `<details>`, and Performance and Rendering start folded. A range is one slider with two thumbs: two range inputs underneath for the keyboard and screen readers, and a drag on the slider that moves the nearer thumb; when both thumbs meet, the drag's direction picks one. On/off fields are switches. React Hook Form, zod and shadcn/ui were considered and left out for now: the panel has no submit and no errors, no control but the seed can hold an invalid value, and shadcn would bring Tailwind and Radix and replace every field for a mostly visual gain. zod comes with a share link, whose input comes from outside; shadcn can come with a docs site. |
| Code and share link (2026-11-28) | Below the snow, the playground shows the code for it, in React or plain JavaScript, with only the options that differ from the defaults, and copies it or a link to the setup. The link keeps the changed options in its hash, readable as `#mode=page&count=300`. Its values come from outside, so each one passes a zod schema built from the panel's slider bounds (`OPTION_BOUNDS`, which the sliders use too) before the playground takes it; a value that fails keeps its default. Without the bounds a link could ask for millions of flakes or a pixel ratio that runs out of memory. The playground's picture is a data URL, so the code names a file instead. The schemas use `zod/mini`: the code view, the link and the schemas add 9.5 KB gzip to the demo (80.4 → 89.9 KB), where full zod would add about 30 KB. |
| Vue wrapper (2026-12-02) | Plain TypeScript with `defineComponent()` and `h()` instead of single-file components, so the package stays on TypeScript 7 and tsdown: vue-tsc crashes on TypeScript 7.0. Vue 3.5 or later. Booleans are declared with `default: undefined`, so an absent one keeps the core's default instead of turning `false`. Tests use Vue Test Utils, because @testing-library/vue hasn't had a release since 2024. Its budget is 700 B: it measures 647 B, and React's 650 B would leave 3 B for the next change. The composable copies the options, so an array edited in place still counts as a change. |
| Angular wrapper (2026-12-02) | TypeScript 6 from a named catalog, because the Angular compiler accepts only TypeScript 6.0; the rest of the repo stays on 7. The snow runs outside Angular's zone. M10 starts with a spike (§12). |
| Wrapper code (2026-12-02) | Each wrapper keeps its own copy of `isEqual()` and the option diff, about 30 lines, instead of a shared private package that every wrapper's build would have to bundle and test. |
| Browser target (2026-12-09) | ES2020 instead of ES2022 for the core and the wrappers, because sites that still get visitors on browsers from 2020 and 2021 crashed on `Array.prototype.at()` and `Object.hasOwn()`. The packages' `lib` is ES2020, and a `dist` test parses each build as ES2020. It costs 3 B in `import { createSnow }`. The React wrapper tells option names by their `true` value, because inherited names such as `toString` are functions: Biome's `noPrototypeBuiltins` rewrites `hasOwnProperty.call()` into `Object.hasOwn()`, and the value check is 8 B smaller anyway. Ships in 0.3.1. |
| Exact core version (2026-12-10) | The wrappers depend on the core with `workspace:*`, which pnpm publishes as the exact version, instead of `workspace:^`. A user who pins a wrapper asked for it: with a caret, a fresh install could still bring a later core that nobody had reviewed with that wrapper. The packages are released together anyway, so the only cost is a second copy of the core for an app that installs the core directly at another version. Ships in 0.3.2. |
| Angular build (2026-12-13) | `@angular/build:library` instead of ng-packagr, which npm marks as deprecated in its favor. The library builder takes the entry points from `exports`, so the package keeps `exports` pointing to its source like the other packages, and it runs through the Angular CLI with an `angular.json` in the package. |
| Angular install scripts (2026-12-13) | The owner approved `allowBuilds` with `esbuild`, `@parcel/watcher`, `lmdb` and `msgpackr-extract` set to `false`: the build, the tests and the example work without their scripts. |
| Angular budget (2026-12-13) | size-limit measures the FESM, which keeps Angular's development metadata, so the budget is 1.7 KB for 1,631 B. An app's production build makes it about 1.1 KB, which the READMEs give. |
| Cursor (2026-12-26) | The owner asked for snow that the mouse scatters. `scatter()` is an opt-in value like `drift()`: the cursor pushes falling flakes aside and knocks settled snow loose. M11 covers the cursor; snow caps on page elements come later (M12). |
| Cursor budgets (2026-12-27) | Set after the prototype, as the owner asked, by only what it needs. `import { createSnow }` and `import { createSnow, drift }` keep 2.55 KB and 3.4 KB. `import { createSnow, drift, scatter }` gets an entry of 4.3 KB for 4,255 B, and the script build goes from 4.3 KB to 5.2 KB for 5,163 B. |

---

## 11. Roadmap after 0.1.0

Three milestones make the snow itself richer: measure first, then add new flakes, then let snow settle. The rules don't change: one branch and PR per milestone, a failing test before every fix, 100% coverage, a green `pnpm verify`, and a changeset for every package change. M6 shipped in 0.1.1; M7 and M8 added exports, a minor bump, and shipped together in 0.2.0.

### M6 · Performance baseline

Numbers come before optimizations, so that M7 and M8 keep the snow cheap.

- **Playground.** A Performance section at the top of the panel:
  - live statistics for the last two seconds: the frame rate, the median and 95th-percentile frame intervals, the snow's main-thread work per frame, the flake count and the canvas size. The work comes from timing the page's `requestAnimationFrame` callbacks, which the meter wraps while it runs;
  - **Stress test**: the page overlay with 5,000 flakes of every shape in two colors;
  - **Run baseline**: the measurements below, in about a minute.
- **What the baseline measures.**
  - It runs on the stress test, drawing every display frame (`fps: Infinity`) and animating even when the OS asks for reduced motion.
  - **Capacity** is the most flakes that keep 95% of the display's frame rate, which it measures without flakes first. The count doubles from 250 until frames drop, then bisects to within 10%, up to 64,000. Each step settles for 0.5 s and measures for 1.5 s.
  - It finds the capacity at pixel ratios 1 and 2, then measures 150, 1,000 and 5,000 flakes at ratio 2 for 3 s each.
  - A hidden tab or paused snow stops it.
- **Steps**, so that later milestones can repeat them:
  1. Quit heavy background work: a busy machine drops frames early.
  2. Open the playground in a maximized window: the demo, or `pnpm playground`. A phone on the same network can open `pnpm playground --host`.
  3. Press **Run baseline**, keep the tab in front, and note the table it shows.
  4. For the CPU use: reload, choose **Over the whole page**, wait 10 seconds, and read the tab's CPU in the browser's task manager. In Chrome that's the renderer and the GPU process.
- **Results** on a MacBook Pro with an M4 Max (2026-11-14):

  | Browser and display | Capacity at ratio 1 / 2 | Work per frame at 150 / 1,000 / 5,000 flakes | CPU at the defaults: tab + GPU |
  |---|---|---|---|
  | Chrome 157, 5K display at 60 Hz (13.1 MP canvas) | 18,000 / 18,000 | 0.2 / 1.1 / 1.9 ms, all at 60 fps | 5.4% + 6.9% |
  | Chrome 157, built-in display at 120 Hz (6.7 MP) | 8,500 / 8,500–9,000 | 0.3 / 0.6 / 1.9 ms, all at 120 fps | 6.8% + 9.2% at 120 fps; 4.6% + 5.7% with the new default |
  | Safari 27.2, Firefox 160 | to be measured by the owner | | |
  | Android phone, Chrome | to be measured by the owner | | — (no task manager) |

- **Findings.**
  - On the Mac, the main thread limits the capacity: the pixel ratio changes neither the capacity nor the CPU use. Above about 8,500 flakes a frame, the work per flake roughly triples, from about 0.37 µs to 1 µs, likely because Chrome flushes the canvas's recorded commands in the middle of the frame.
  - At the default 150 flakes, most of the CPU goes to presenting a changed canvas every frame: an animated canvas without flakes costs 80% as much. The frame rate is the lever, not the flake loop.
- **Candidates.**
  - **High-refresh screens: done.** `fps` defaults to 100 (§10). On the 120 Hz display that cut the default snow from 16% to 10% of a core.
  - **Large canvases: dropped.** Pixel ratio 1 and 2 gave the same capacity and CPU use, even on the 13-megapixel canvas of the 5K display.
  - **Downscaled sprites: moved to M7.** Chrome samples a shrinking sprite with mipmaps: `low`, `medium` and `high` smoothing look the same down to an eighth of the sprite's size. M7 checks Safari and Firefox with its detailed shapes.
  - **The flake loop: dropped.** Sorting flakes by sprite, setting `globalAlpha` once and drawing without rotation each stayed within the noise of the capacity, about 10%.
- **Not in M6.** A worker renderer and WebGL stay in the backlog. The main thread limits the capacity at more than 8,000 flakes a frame, well beyond what a page needs.
- **Release.** A `patch` changeset for the default frame rate.

### M7 · More snowflakes

The new shapes are named exports of `@zimaleto/zima`, next to `dot`, `star` and `crystal` (§10).

- Tree-shaking keeps `import { createSnow }` unchanged however many there are.
- The React wrapper re-exports them, so Server Components can pass them as props.

```ts
import { createSnow, crystals, dendrite, dot } from "@zimaleto/zima";

createSnow({ size: [4, 12], shapes: [...crystals(8), { shape: dendrite, weight: 2 }, dot] });
```

| Export | Looks like | Drawn as |
|---|---|---|
| `dendrite` | the classic fern-like snowflake: six arms with rows of side branches that shorten towards the tip | filled arms that narrow towards the tip, with thinner side branches at 60° |
| `bokeh` | an out-of-focus flake that adds depth when mixed with sharp ones | a radial fade to transparent, baked into the sprite, so there's no blur per frame |
| `crystals(count, seed?)` | `count` different stellar crystals | generated, see below |

- **`crystals()`**
  - Every crystal has six arms with mirror-symmetric branches, drawn like `dendrite`. The generator varies:
    - the number of branch pairs, from two to four;
    - where the branches start and how long they are;
    - the arm width;
    - whether a hexagonal ring surrounds the center.

    The symmetry makes every combination look like a real crystal.
  - The same arguments return the same array of the same shapes, as `text()` does. Inline calls don't rebuild sprites, and `<Snowfall>` sees no change.
  - `seed` picks other designs. It's independent of the snow's `seed` option.
  - It uses the core's seeded generator, so the crystals are the same on every page load.
  - `count` is rounded and clamped to 1–32, because each crystal is one more sprite per color. Eight crystals in two colors render 16 small sprites once and cost nothing extra per frame.
- **Rules for every new shape.**
  - Line widths scale with the radius, with a floor of one pixel in the sprite.
  - Everything stays within 1.25 radii (the sprite contract, §5).
  - Detail needs room: at the default `size` of 2–5 px, detailed shapes read as dots, so the README and the playground suggest a size for each.
  - A shared internal helper draws the six rotated copies, wherever that saves bytes.
- **Playground.**
  - The Shapes panel gets the new shapes and a crystal count.
  - A gallery draws each shape large.
  - A preset shows the detailed shapes at a size where they read.
- **Tests** are in §8: pixel checks of each shape's sprite, `crystals()`, the script build's exports and the type tests.
- **Docs and release.** The core README describes each shape and the size it needs. A `minor` changeset.
- **Results** (2026-11-17).
  - **Owner review.** The first draft also had `plate`, `needle` and `sparkle`, and crystals drawn with even strokes and hexagonal plates at the tips. The owner found too many shapes that didn't look good: the plate read as a hexagon icon, the needle as a dash or rain, the sparkle as a glint rather than snow, and the plates at the tips as lollipops. M7 keeps three shapes and draws the crystals the way real ones look (§10).
  - **Size.** `import { createSnow }` stays at 2,473 B. The script build grows by 501 B to 3,395 B, so its budget becomes 3.5 KB.
  - **One drawing for stellar crystals.** `dendrite` and `crystals()` share `drawStellar()` in `stellar.ts`. A design sets the arm width, the number of branch pairs, where they start and how long they are, and the ring around the center; `dendrite` is a fixed design. Arms and branches are filled bars that narrow to 30% of their width, and a branch starts at 70% of the arm's width where it grows. Ice grows side branches at 60°, so every design does too.
  - **Each part gets its own fill.** With the arms and branches in one path, Chrome anti-aliased the overlaps unevenly, and a crystal differed from itself turned upside down by up to 9%. Filled one by one, every shape stays within 1.2%.
  - **Shared helpers.** `drawAround()` draws evenly turned copies, and `traceHexagon()` and `traceStar()` build on it; `traceTaper()` traces the bars. `star` and `crystal` now use them too, which saved 50 B in the script build; both render the same pixels as before.
  - **`bokeh` is a masked disc.** A canvas gradient can't fade an arbitrary CSS color to transparent, so the shape paints a disc in the flake's color and keeps part of it with a black-to-clear mask (`destination-in`).
  - **Bundles keep a top-level `Math.sqrt()`.** Rolldown kept a top-level `Math.sqrt(3) / 2` in `import { createSnow }`, 3 B, although nothing used it. Constants in shape modules stay plain arithmetic.
  - **Downscaled sprites.** In Chrome the detailed shapes stay clean down to a quarter of the sprite's size. Below a radius of about 5 px they read as dots, as the README says. Safari and Firefox are for the owner to check with the **Detailed shapes** preset.

### M8 · Snow drifts

Flakes that reach the bottom of the canvas settle there, and a layer of snow builds up. For the page overlay that's the bottom of the viewport; for an element, the bottom of the element. It's opt-in: only apps that import it pay for it.

```ts
import { createSnow, drift } from "@zimaleto/zima";

createSnow({ ground: drift({ depth: 40 }) });
```

- **API.**
  - **`ground`** is a new option: what happens to flakes at the bottom. Unset, they fall out of view and respawn at the top, as now. It takes a value rather than a boolean for two reasons: the drift code stays out of bundles that don't use it, and later grounds (snow on page elements, rain splashes, fallen leaves) fit the same option.
  - **`drift({ depth, melt })`**
    - `depth` is the deepest the snow gets, in CSS px (default 40).
    - `melt` is how fast it sinks, in px per second (default 0, never). Melting works against the snowfall: a light snow with a fast melt barely builds up, and the drift disappears after the snow stops.
    - How fast it grows follows the snowfall: more and bigger flakes pile up faster. The growth per flake is tuned so that the default snowfall fills the default drift in about a minute.
  - **Sharing and comparing.** `drift()` returns plain data, so two calls with the same options compare equal in the React wrapper, and an inline prop doesn't reset the drift. Each snowfall keeps its own drift, so one value can be shared.
  - **Server Components.** It's a function, like `text()`, so a Server Component can't call it; it belongs in a client component.
- **How it works.**
  - A height map keeps the depth of the snow for each column, a few CSS px wide.
  - A flake whose drawn position (sway included) reaches the surface settles:
    - it slides to the lowest column within a short reach, which keeps the surface as smooth as settled snow (an angle of repose);
    - that column grows by an amount based on the flake's size;
    - the flake respawns at the top.
  - **The layer.**
    - The drift is drawn on a cached layer as wide as the canvas and `depth` high.
    - A settling flake is stamped onto the layer with its own sprite and color, fully opaque because settled snow is solid, resting on the snow it hit. The columns it raised are filled in the snow's color and half bury it. The drift is made of the flakes that fell, without holes: a faint stamp would let the page show through, and one set on top of its own snow would hang over a lower neighbor.
    - Each frame copies the layer once, behind the falling flakes.
  - At full depth, flakes still settle and refresh the surface, but the drift stops growing.
  - Melting moves the layer down a whole pixel at a time and lowers the height map exactly as far, so the snow that lands next meets the snow under it without a clear row of pixels between them.
  - A flake whose shape isn't ready, such as an `image()` that's still loading, settles without a stamp.
- **Cost.**
  - Per frame: one height-map read per flake, and one `drawImage` for the layer.
  - Per settled flake: one stamp, and a short walk over the neighboring columns.
  - No allocations per frame. The height map and the layer are rebuilt only on resize.
- **Edge cases.**
  - **Resize.** The height map is resampled to the new width, and the layer is redrawn scaled, just as flakes keep their place relative to the canvas. A change in height doesn't move the drift, because it's measured from the bottom.
  - **Pixel ratio.** A new ratio redraws the layer at that ratio.
  - **Pausing.** `stop()` and the visibility pause freeze the drift with the snow. `destroy()` drops it.
  - **Reduced motion.** `static` draws the drift as it is without growing it. `reduce` lets it grow at the slower pace of fewer, slower flakes.
  - **`update()`.**
    - New drift options keep the snow that has settled, clamped to the new depth.
    - `ground: undefined` clears it.
    - A new `color` doesn't recolor settled snow.
- **Engine integration.**
  - The engine creates one ground instance per snowfall from the `ground` option and calls it at three points:
    - after each step, to settle flakes;
    - at the start of each draw, to copy the layer;
    - when the canvas is fitted, to resample.
  - The interface is internal. Only the core's own grounds implement it, so it can change in any release. `Ground` is exported as a type only.
- **Size.** The drift counts only in bundles that import it, under its own size-limit entry, `import { createSnow, drift }`; the budgets are in §7 and §10.
- **Code.** A new `ground/` module in the core (§3), with CLAUDE.md's module list updated to match.
- **Tests** are in §8: the height map in Node, the drift in Chromium on the manual clock, the type tests, the React wrapper's `ground` and `isEqual`, and the script build's exports.
- **Playground and docs.**
  - The playground gets a Drift section: on or off, depth, melt and a reset.
  - The READMEs explain `ground` and `drift()`.
  - The vanilla example lets snow pile up on its hero.
  - A `minor` changeset.
- **Open questions, answered** (2026-11-18).
  - **A head start: no.** A new snowfall starts with an empty drift, and the owner chose that: the drift building up is the point. Under `static` reduced motion there's no drift.
  - **Stamps or a smooth fill: both.** With each band filled in its flake's color, snow in several colors piled up as a mosaic of stripes. The body is filled in the first color, with whole-pixel edges so bands meet without seams, and the stamps on top give it a frosty edge in every color.
  - **Mobile viewports: for the owner to check.** The drift is measured from the bottom, so it follows the viewport as the address bar shows and hides, but this needs checking on iOS Safari and on Chrome for Android.
- **Results** (2026-11-18).
  - **Mounds.** A flat band looked like a bar of UI rather than snow. `shelterAt()` gives each column a share from 45% to 100% of the snow it gathers and the depth it holds, from two slow waves about 360 and 1,090 px long, so the drift forms gentle mounds.
  - **The angle of repose.** Snow lands in parts of at most 2 px per 4 px column, and each part rolls downhill while landing would make the slope steeper than about 27°. Each roll goes strictly downhill, so it ends, and no two neighbors ever differ by more than 2 px.
  - **How fast it builds.** A flake brings twice its radius squared in column-px. Measured over a 1440 × 900 page with the default snowfall, the lowest 15 px fill within a minute and the drift is close to its mounds' full height after 75 s.
  - **Size.** The hook took 37 B of `import { createSnow }`, which measures 2,510 B. The drift itself is 837 B, above the 0.5–0.7 KB estimate: object properties don't minify, so the height map became a plain array and the layer a closure, which won back about 90 B.
  - **The interface.** The engine passes the whole settings to `fit()`, which is shorter than passing the largest radius and the first color, so the internal `GroundLayer` type mentions `Settings`.

### M11 · Cursor

The owner asked for snow that scatters under the mouse, like the winter theme of the Claude app (2026-12-26). It builds on the drift: the cursor pushes falling flakes aside and knocks settled snow loose, which flies up and settles again further on.

- **API.** `pointer: scatter({ radius })`, an opt-in value like `drift()`: plain data (`radius`, 60 CSS px by default, and a shared `start`), so equal options compare equal in the wrappers. Unset, the cursor does nothing. `Pointer` is exported as a type only, and `PointerLayer`, which the engine calls, is internal.
- **Lifecycle.**
  - The engine stops the pointer and starts it again whenever it applies options, as it does for the ground: after `update()`, and when reduced motion turns on or off. `destroy()` stops it.
  - `start()` returns nothing while the visitor asks for reduced motion, unless `reducedMotion` is `"ignore"`.
  - Stopping removes the listener and takes the loose snow out of the air, which would otherwise stay as flakes beyond the snowfall's count.
- **Input.**
  - One passive `pointermove` listener on `window`, so the canvas keeps `pointer-events: none` and the page under it works as before.
  - Each frame turns the move since the last frame into one segment in canvas px, measured with `getBoundingClientRect()`.
  - A segment faster than 8,000 px/s isn't a sweep: the pointer left the page and came back elsewhere.
- **Pushing falling flakes.**
  - A flake within `radius` of the segment gets a velocity away from the path, stronger the faster the cursor, plus 30% of the cursor's own velocity. Its share runs from all of it on the path to none at the edge of the reach.
  - The velocity fades to about a third in 0.4 s, and a flake slower than 4 px/s is left to fall on its own.
- **Digging into settled snow.**
  - `GroundLayer` gets an optional `settled()`, which the drift implements: its height map, its layer and the canvas height, as a tuple because property names don't minify.
  - The cursor digs within 40% of its reach and samples its path every half of that, so scoops leave no ridges between them.
  - `cut()` lowers each column the circle overlaps to the circle's lowest point over that column, and a pixel more. The picture is cleared along the exact circle, so it never reaches below a column's height, and the snow that later fills the scoop leaves no gaps. Cutting at the column's center left thin dark slits along the floor of every scoop.
  - The height map can't hold an overhang, so the picture loses everything above the cursor's center within the dig radius, and the round bottom of the scoop below it.
  - The round bottom is erased with an opaque fill: `destination-out` erases as much as the fill is opaque, and the layer keeps the snow's own color as its fill style, which may be see-through.
- **Loose snow.**
  - The snow a scoop removes becomes flakes of the smallest size, one per flake's worth (its radius squared times `GROWTH`), so snow is neither made nor lost. Beyond 160 in the air at once, it's lost.
  - Each is thrown up at 90–180 px/s, with 30% of the cursor's velocity and up to 60 px/s sideways.
  - They join the snowfall's flakes, so the engine moves, draws and settles them like any other. The pointer runs after the step and before the ground, and takes out a loose flake once the ground has sent it back to the top, which is how it knows the flake settled.
  - The cursor doesn't push loose snow, which it would otherwise throw straight back down.
- **Size.** The hook in the engine costs every bundle 33 B, and the cursor 863 B where it's imported, under its own size-limit entry. The owner set the budgets after the prototype (§7, §10).
- **Code.** A new `pointer/` module in the core (§3), with CLAUDE.md's module list updated to match. The cut lives with the height map in `ground/`.
- **Tests** are in §8: `cut()` and `scatter()` in Node, the pointer in Chromium stepped by hand, the type tests, the wrappers' re-exports and comparisons, and the script build's exports.
- **Playground and docs.** A Cursor section in the playground: on or off, and the reach. The code view writes `pointer: scatter()`. The READMEs explain `pointer` and `scatter()`, and the vanilla example lets the cursor stir the snow in its hero. A `minor` changeset.
- **Later.** Snow caps on page elements (M12): snow that settles on the top edges of chosen elements, which the cursor can then knock off.

---

## 12. Vue and Angular wrappers

Two milestones bring the wrappers that §1 promises: Vue, then Angular. Each is a package of its own that behaves like the React wrapper (§6): the same options plus `fullscreen` and `paused`, options compared by value with only the changed ones sent to `update()`, a canvas that fills its parent or covers the viewport, and the core's shapes and types re-exported. The rules don't change: one branch and PR per milestone, 100% coverage, a green `pnpm verify`, and a changeset.

**TypeScript 7.** Version 7.0 ships no JS API (§2). On 2026-12-02, vue-tsc 3.3 crashes on it, `@angular/compiler-cli` and `@angular/build` 22.3 accept only TypeScript 6.0, and 7.1 with a new API is in beta. So the Vue wrapper avoids Vue's compiler and stays on TypeScript 7, and the Angular wrapper takes TypeScript 6 from a named catalog until Angular supports 7.

### M9 · Vue

```vue
<script setup lang="ts">
import { crystal, Snowfall } from "@zimaleto/zima-vue";
import { ref } from "vue";

const isPaused = ref(false);
</script>

<template>
    <Snowfall fullscreen :count="200" :wind="15" :shapes="[crystal]" :paused="isPaused" />
</template>
```

```ts
// or bring your own canvas, which needs a CSS size
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
useSnowfall(canvas, () => ({ density: 0.5, paused: isPaused.value }));
```

- **Vue 3.5 or later** (`peerDependencies.vue: "^3.5"`), the release that brought `useTemplateRef()`.
- **No single-file components.** The package is plain TypeScript: `defineComponent()` with a setup function that returns an `h()` render function. TypeScript 7 type-checks it and tsdown builds it, with no Vue compiler and no vue-tsc. `Snowfall` is typed `DefineSetupFnComponent<SnowfallProps>`, which `isolatedDeclarations` needs, and Volar reads that type to check users' templates.
- **Props** are every core option, `fullscreen` and `paused`, in camelCase or kebab-case.
  - They're declared at runtime too, so Vue tells them from attributes. A type check fails the build if the core gains an option that the declarations don't name, as in React.
  - Booleans are declared `Boolean` with `default: undefined`. A bare attribute (`<Snowfall fullscreen>`) is `true`, and an absent one stays `undefined`, so `parallax` and `pauseWhenHidden` keep the core's default of `true`; Vue would otherwise turn an absent boolean into `false`.
  - Other options accept any value, and the core repairs bad ones.
- **Attributes** (`class`, `style`, `aria-hidden`, `data-*`) fall through to the `<canvas>`, and `style` merges over the layout styles. The canvas is the component's `$el`. As usual in Vue, unknown attributes aren't type errors.
- **Layout** is React's: the canvas fills its parent, `fullscreen` makes it the fixed overlay with `z-index: 9999`, and it has `aria-hidden="true"`.
- **`useSnowfall(target, options)`.**
  - The target is a template ref, a getter or an element. The options are an object, a ref, a reactive object or a getter.
  - A watcher on the options copies them: arrays and plain objects all the way down, functions such as custom shapes as they are. Copying reads every value, so an array edited in place counts as a change, and the core never holds the caller's arrays. The watcher sends the changed options to `update()` (a removed one as `undefined`) and applies `paused`.
  - A watcher on the target, flushed after rendering, creates the snowfall from the latest copy once the element is there, and destroys it when the target changes or goes and on unmount. Unlike React's hook, it follows a new element without a remount, because a template ref is reactive. It comes second, so when the target and the options change together, the new snowfall gets the new options.
  - The snowfall starts one microtask after mounting, once Vue has filled the template ref.
- **Server rendering.** `renderToString()` gives the canvas and runs no browser code: the target is empty on the server, so the options are only copied. Nuxt needs nothing special. There's no client boundary as in React Server Components, so the shapes, `drift()`, `scatter()`, `text()` and `image()` can be created anywhere.
- **Size.** `import { Snowfall }` without the core and Vue measures 647 B, of which copying the options takes 37 B. Its budget is 700 B (§7).
- **Tests** are in §8.
- **Example.** `examples/vue`: Vite with `@vitejs/plugin-vue` and one single-file component, `App.vue`, with snow and a drift in the hero and a Stop button. CI builds it. It has no `typecheck` script, because a single-file component's template needs vue-tsc.
- **Playground.** The code view gets a Vue tab: `<Snowfall>` in a `<script setup>` component, or `useSnowfall()` on a canvas, with kebab-case props and strings in single quotes inside bound values.
- **Lint.** Biome reads only the script of a `.vue` file, so an override turns off its unused-name rules there (§4).
- **Release.** A `minor` changeset, so every package moves to 0.3.0 (fixed mode). npm trusted publishing works only for a package that exists, so before the Version Packages PR is merged, the owner stages `@zimaleto/zima-vue` once from a local checkout and adds the trusted publisher, as for the first release (§7). The placeholder build is rejected only after the first real version is approved: on 2026-12-07 rejecting it first deleted the package and its trusted publisher, and both had to be set up again.
- **Not in M9.** A Nuxt module, which the component doesn't need, and a Nuxt example: the SSR test covers server rendering.

### M10 · Angular

```html
<zima-snowfall fullscreen [count]="200" [wind]="15" [shapes]="shapes" [paused]="isPaused()" />

<!-- or on your own element; a <canvas> needs a CSS size -->
<canvas [zimaSnowfall]="{ density: 0.5 }" style="width: 100%; height: 300px"></canvas>
```

- **Angular 21 or later** (`peerDependencies["@angular/core"]: "^21.0.0 || ^22.0.0"`), the majors Angular supports on 2026-12-03. The package needs only `@angular/core`.
- **Standalone and signal-based.**
  - `Snowfall` (`<zima-snowfall>`) has a signal input for every core option, plus `fullscreen` and `paused`. A `satisfies` check fails the build when the core gains an option without an input.
  - The boolean inputs use `booleanAttribute`, so a bare attribute is `true`. An absent one stays `undefined` and keeps the core's default, because Angular applies the transform only to bound values.
  - `SnowfallDirective` (`[zimaSnowfall]`) takes the options as one input, `paused` included, and is the counterpart of `useSnowfall()`. A bare `zimaSnowfall` means the default options. It works on any element: the core draws on a `<canvas>` and adds a canvas inside anything else (§5).
  - Both work in zoneless apps and in apps with zone.js.
- **The host is the layer.**
  - The component's template is empty. Its host element gets `aria-hidden="true"` and the layout: `display: block; position: absolute; inset: 0; pointer-events: none`, or `position: fixed; z-index: 9999` with `fullscreen`.
  - The core adds the canvas inside the host, as it does for any element that isn't a canvas.
  - `class` and `style` on `<zima-snowfall>` style that layer. A static `style` wins over the layout bindings, because Angular ranks template styles above host bindings.
- **Lifecycle.** The component and the directive share `connectSnowfall(element, options)`, which runs in their constructors:
  - An `effect()` copies the options with `snapshot()`, as the Vue wrapper does, compares them by value, and sends the changed ones to `update()` and `paused` to `start()` or `stop()`. The copy keeps the caller's arrays out of the core, and an array edited in place counts once it's passed again.
  - `afterNextRender()` creates the snowfall from the latest options once the view is in the DOM. It never runs on the server, so server rendering gives the empty host.
  - `DestroyRef` destroys the snowfall.
  - Every call into the core runs in `NgZone.runOutsideAngular()`, so apps with zone.js don't run change detection on every frame. Angular already runs render hooks outside its zone; the effect needs the call.
  - Angular inputs compare by reference, so an array edited in place isn't seen until it's passed again. The README says to pass a new one, as with signals.
- **Build.**
  - The Angular CLI's library builder (`@angular/build:library`, run by `ng build` with an `angular.json` in the package) builds the Angular Package Format into `dist`: a FESM2022 bundle with partial declarations, its types, and a `package.json` with `exports`. It replaced ng-packagr, which npm marks as deprecated in its favor (§10).
  - It takes the entry points from `exports`, which point to `./src/index.ts` as in the other packages.
  - `publishConfig.directory: "dist"` does two things: `pnpm pack` and `pnpm stage publish` take that folder and write the core's exact version in place of `workspace:*`, and pnpm links the package to it in the workspace (`linkDirectory` defaults to `true`). The built `package.json` keeps `publishConfig`, which does nothing for users.
  - publint and attw check `dist`. publint lists the files instead of packing them, because `pnpm pack` inside `dist` would follow `publishConfig.directory` once more.
  - The builder adds `tslib` to the dependencies only when the code imports it, and this code doesn't.
  - TypeScript 6 comes from the named catalog `angular`.
- **Tests.**
  - Vitest compiles the components with Analog's Vite plugin (`@analogjs/vite-plugin-angular`), which takes the compiler from `@angular/build`. Version 3.1 requires `typescript` without declaring it, so `packageExtensions` makes it a peer (§4).
  - Plain JIT can't see signal inputs (NG0303), and the Angular CLI's runner can't join the root `projects` config.
  - TestBed is set up by hand and runs zoneless, so `@analogjs/vitest-angular` isn't needed. The setup file also resets TestBed after each test, because Angular registers that through a global `afterEach()`.
  - Three projects:
    - `unit` runs in happy-dom with the core mocked.
    - `ssr` renders with `@angular/platform-server` and the real core. It loads `@angular/compiler`, because Vitest doesn't link Angular's own partially compiled packages.
    - `dist` checks the build (§8).
  - `typecheck` runs `ngc` with `noEmit`, so test templates are checked with `strictTemplates` too.
- **Size.** Brotli, without the core and `@angular/*`:
  - From the FESM, `import { Snowfall }` measures 1,631 B, under a budget of 1.7 KB (§7). The FESM keeps Angular's development metadata, so the directive alone measures about the same.
  - After an app's linker in production mode, the component is 1,095 B and the directive 675 B, both 67 B more than in the spike, which didn't copy the options.
- **Example.**
  - `examples/angular` is an Angular CLI app (`@angular/build:application`) with snow and a drift in the hero and a Stop button. CI builds it, and `ng build` checks its template. In Chromium it snows, and Stop and Start work.
  - It reads the package's build through the `dist` link, so Turborepo builds the package first, and the app's linker processes it as it would for users.
  - Its tsconfig maps `@zimaleto/zima` to the core's build as well. Through `exports`, the core's source would reach the bundle from outside the TypeScript program, and the Angular compiler warns about each of its files.
  - Its dev server turns off Vite's prebundling (`prebundle: false`) for the same reason: the prebundler follows `exports` to the core's source, and can't resolve its imports without extensions.
- **Install scripts.** The Angular tools bring four:
  - `esbuild`, from Vite and `@angular/build`;
  - `@parcel/watcher`, through sass;
  - `lmdb` and `msgpackr-extract`, for the optional persistent cache of `@angular/build`.

  The library build, the tests, and the example's build and dev server all work without them, so `allowBuilds` lists all four as `false` (owner's decision, §10).
- **Playground.** The code view gets an Angular tab: `<zima-snowfall>` in a component, or `zimaSnowfall` on a canvas with the options in a field. Values that need an import, such as shapes and `drift()`, become fields of the component, because a template reads only the component.
- **Release.** A `minor` changeset, so every package moves to 0.4.0 (fixed mode). Before the Version Packages PR is merged, the owner stages `@zimaleto/zima-angular` once as a 0.0.0 placeholder and adds the trusted publisher, as in M9. The placeholder is rejected only after 0.4.0 is approved. 0.4.0 came out on 2026-12-24.
- **The spike (2026-12-03)** answered five questions with a prototype, which the bullets above describe:
  1. **Where the canvas goes.** The host is the layer, and the core adds the canvas. A TestBed test showed that `class` and a static `style` on `<zima-snowfall>` reach it.
  2. **How Vitest compiles the components.** With Analog's plugin. Plain JIT fails on signal inputs, and the CLI runner stays outside the root `projects` config.
  3. **Which Angular majors the build supports.** 21 and 22. Built with 22.3.2, the FESM was linked by 21.2.27's linker, rendered on the server and run in happy-dom with 21.2.27. The highest `minVersion` in its declarations is 17.1.0, as it is in the library builder's build.
  4. **Whether the example reads the source or the build.** The build, through the `dist` link. In Chromium it snows, the drift builds, and Stop and Start work.
  5. **Which install scripts are needed.** None of the four.

## 13. Beyond snow (vision)

This isn't scheduled. It's written down so that M6–M8 don't close any doors. The name already fits: *zima* is winter and *leto* is summer.

- **Rain** fits the same engine:
  - fast streaks, each one sprite stretched along its velocity;
  - splashes as a `ground`, and maybe puddles;
  - flashes for a thunderstorm.
- **Autumn leaves and spring petals** fall slowly and flutter:
  - a pseudo-3D flip, where the sprite is scaled on one axis by the cosine of a phase tied to the sway;
  - gusts that lift them;
  - fallen leaves as a `ground`.
- **Summer** is mostly not particles: soft sun rays, a glow, a rainbow after rain. These need a second kind of effect, a slow overlay that's redrawn rarely instead of every frame. Fireflies at night are particles again.
- **Weather** picks the effect for the visitor.
  - It starts with the date and the time zone. That needs no permission prompt and no network, and the time zone usually tells the hemisphere, so December brings snow in Oslo and summer in Sydney.
  - Real weather comes only on the site's terms. Either the site passes in the conditions, or an opt-in adapter asks a weather API (Open-Meteo, for example, needs no key).
  - The library never asks for the visitor's location on its own. A geolocation prompt is a poor trade for a decoration, and a location is personal data.
- **Architecture, when it starts.** Rain is the second effect, so that's the time to move the shared parts into an engine package that `zima` and the new effects build on, and not before. The shared parts are the loop, the pool, the sprites, sizing, the pauses and reduced motion. Package names are decided then, and `@zimaleto/zima` stays the snow.
