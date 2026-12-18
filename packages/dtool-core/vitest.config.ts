import { resolve } from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        alias: [
            {
                find: /^monaco-editor$/,
                replacement: resolve(__dirname, "./src/test/mocks/monacoEditor.ts"),
            },
            {
                find: "@",
                replacement: resolve(__dirname, "./src"),
            },
            {
                find: /^dtool-adapter-utools$/,
                replacement: resolve(__dirname, "../dtool-adapter/utools/src/index.ts"),
            },
        ],
    },
    test: {
        globals: true,
        include: ["src/**/*.test.ts"],
    },
});
