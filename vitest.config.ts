import { defineConfig } from "vitest/config";


export default defineConfig({

    test: {

        environment: "node",

        include: [
            "tests/**/*.test.ts"
        ],

        clearMocks: true,

        restoreMocks: true,

        fileParallelism: false,

        testTimeout: 10000,

        hookTimeout: 30000,

        coverage: {

            provider: "v8",

            reporter: [
                "text",
                "html",
                "lcov"
            ],

            reportsDirectory: "./coverage",

            include: [
                "domain/**/*.ts",
                "application/**/*.ts",
                "infrastructure/**/*.ts",
                "presentation/**/*.ts"
            ],

            exclude: [
                "**/*.types.ts",
                "**/*.type.ts",
                "**/*.d.ts"
            ]

        }

    }

});