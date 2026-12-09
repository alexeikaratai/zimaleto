---
"@zimaleto/zima": patch
"@zimaleto/zima-react": patch
"@zimaleto/zima-vue": patch
---

Run in browsers from 2020 on (Chrome 80, Firefox 74, Safari 14): the packages now target ES2020 instead of ES2022, and no longer call `Array.prototype.at()` or `Object.hasOwn()`, which crashed the page in older browsers.
