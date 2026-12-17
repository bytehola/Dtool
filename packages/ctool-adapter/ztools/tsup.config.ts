import {defineConfig} from "tsup";

export default defineConfig({
    entry: ["./src/release.ts"],
    outDir: "./dist/",
    format: ["cjs"],
    platform: "node",
    target: "node16",
    dts: true,
    clean: true,
});
