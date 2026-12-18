import { resolve } from "path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";
import svgLoader from "vite-svg-loader";
import dtoolPlugin from "./vitePlugin";
import HtmlConfig from "vite-plugin-html-config";
import {buildVersion} from "dtool-adapter-base";

export default defineConfig({
    base: "./",
    plugins: [
        dtoolPlugin(),
        HtmlConfig({
            metas: [
                {
                    name: "dtool-version",
                    content: buildVersion(),
                },
                {
                    name: "dtool-build-timestamp",
                    content: `${Date.parse((new Date()).toString()) / 1000}`,
                },
            ],
        }),
        vue(),
        svgLoader({
            defaultImport: "component",
        }),
        VitePWA({
            injectRegister: null,
            registerType: "prompt",
            manifest: false,
            workbox: {
                navigateFallbackDenylist: [
                    /^\/api/,
                    /^\/privacy/,
                ],
                globPatterns: ["**\/*.{js,css,html,png,jpg,ico,svg,json}"],
                cleanupOutdatedCaches: true,
                maximumFileSizeToCacheInBytes: 10485760,
            },
        }),
    ],
    resolve: {
        alias: {
            "@": resolve(__dirname, "./src"),
        },
    },
    build: {
        assetsDir: "_assets",
        emptyOutDir: true,
        rollupOptions: {
            input: {
                index: resolve(__dirname, "index.html"),
            },
        },
        reportCompressedSize: false,
    },
});
