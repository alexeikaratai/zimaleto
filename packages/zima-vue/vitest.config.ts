import { defineConfig } from "vitest/config";

export default defineConfig({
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
                    typecheck: {
                        enabled: true,
                        include: ["src/**/__tests__/*.test-d.ts"],
                    },
                },
            },
        ],
    },
});
