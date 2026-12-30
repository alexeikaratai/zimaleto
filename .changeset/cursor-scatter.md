---
"@zimaleto/zima": minor
"@zimaleto/zima-react": minor
"@zimaleto/zima-vue": minor
"@zimaleto/zima-angular": minor
---

Let the cursor stir the snow: the new `pointer` option takes `scatter({ radius })`, and falling flakes near the cursor's path are pushed aside, while a `drift()` it sweeps through is scooped out and its snow thrown up to settle again further on. `radius` is how far the cursor reaches, 60 px by default. It follows pointer moves on the window, so the snow still lets clicks through, and it stays off under reduced motion unless `reducedMotion` is `"ignore"`. Only bundles that import `scatter` pay for it. The wrappers re-export `scatter` and pass `pointer` as a prop or input.
