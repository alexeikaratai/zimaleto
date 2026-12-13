import { fileURLToPath } from "node:url";
import angular from "@analogjs/vite-plugin-angular";
import { defineConfig } from "vitest/config";

export default defineConfig({
    // The root config runs this one from the repo root, so the tsconfig path is resolved from this file.
    plugins: [angular({ tsconfig: fileURLToPath(new URL("tsconfig.spec.json", import.meta.url)) })],
    test: {
        restoreMocks: true,
        coverage: {
            provider: "v8",
            include: ["src/**"],
            exclude: ["src/**/__tests__/**"],
            reporter: ["text", "lcov"],
            thresholds: {
                lines: 100,
                functions: 100,
                branches: 100,
                statements: 100,
            },
        },
        projects: [
            {
                extends: true,
                test: {
                    name: "unit",
                    environment: "happy-dom",
                    include: ["src/**/__tests__/*.test.ts"],
                    exclude: ["src/**/__tests__/*.ssr.test.ts", "src/**/__tests__/*.dist.test.ts"],
                    setupFiles: ["src/__tests__/support/testBed.ts"],
                },
            },
            {
                extends: true,
                test: {
                    name: "ssr",
                    environment: "node",
                    include: ["src/**/__tests__/*.ssr.test.ts"],
                },
            },
            {
                extends: true,
                test: {
                    name: "dist",
                    environment: "node",
                    include: ["src/**/__tests__/*.dist.test.ts"],
                },
            },
        ],
    },
});
