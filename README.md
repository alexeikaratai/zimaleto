# zimaleto

Tiny, zero-dependency canvas snowfall for the web. [Live demo](https://alexeikaratai.github.io/zimaleto/)

| Package | What |
|---|---|
| [`@zimaleto/zima`](packages/zima) | Framework-agnostic core: zero dependencies, about 2.5 KB brotli, plus a `<script>` build |
| [`@zimaleto/zima-react`](packages/zima-react) | React 19 wrapper, ≤ 650 B on top of the core |
| [`@zimaleto/zima-vue`](packages/zima-vue) | Vue 3.5 wrapper, ≤ 700 B on top of the core |
| [`@zimaleto/zima-angular`](packages/zima-angular) | Angular 21+ wrapper, about 1.1 KB on top of the core in a production build |

Examples: [Vite without a framework](examples/vanilla), [the Next.js App Router](examples/nextjs), [Vite with Vue](examples/vue) and [the Angular CLI](examples/angular). The demo is the [playground](apps/playground), deployed from `main`.

## Development

You need Node 26 (`nvm install` reads `.nvmrc`) and pnpm 12.

```sh
pnpm install
pnpm exec playwright install chromium
pnpm verify
```

`pnpm verify` runs the same checks as CI: lint, typecheck, tests, build and size. `pnpm playground` starts the playground at http://localhost:5173/zimaleto/. The roadmap is in [PLAN.md](PLAN.md), and the working rules and code style are in [CLAUDE.md](CLAUDE.md).

## License

[MIT](LICENSE)
