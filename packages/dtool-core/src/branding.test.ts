import {readFileSync, statSync} from "node:fs";
import {proxy} from "dtool-config";
import {describe, expect, it} from "vitest";

const readText = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const readHtmlTitle = (path: string) => readText(path).match(/<title>([^<]+)<\/title>/)?.[1];

describe("product branding", () => {
    it.each(["../index.html", "../tool.html", "../popup.html"])(
        "uses Dtool in %s",
        path => {
            expect(readHtmlTitle(path)).toBe("Dtool");
        },
    );

    it.each(["../index.html", "../tool.html", "../popup.html"])(
        "uses the bracket gate icon in %s",
        path => {
            expect(readText(path)).toContain('icon/bracket-gate.svg');
        },
    );

    it("ships the bracket gate icon in every host size", () => {
        expect(readText("../public/icon/bracket-gate.svg")).toContain("Bracket Gate");
        for (const file of ["icon_60.png", "icon_96.png", "icon_180.png", "icon_512.png", "icon_1024.png", "icon_chrome.png", "icon_utools.png"]) {
            expect(statSync(new URL(`../public/icon/${file}`, import.meta.url)).size).toBeGreaterThan(0);
        }
        expect(statSync(new URL("../public/favicon.ico", import.meta.url)).size).toBeGreaterThan(0);
    });

    it("uses Dtool in the uTools manifest", () => {
        const manifest = JSON.parse(readText("../../dtool-adapter/utools/resources/plugin.json"));
        expect(manifest.pluginName).toBe("Dtool");
    });

    it.each(["chrome", "edge", "firefox"])("uses Dtool in %s locales", browser => {
        for (const locale of ["en", "zh_CN"]) {
            const messages = JSON.parse(readText(
                `../../dtool-adapter/${browser}/resources/_locales/${locale}/messages.json`,
            ));
            expect(messages.main_manifest_name.message).toMatch(/^Dtool - /);
            expect(messages.main_manifest_name.message.length).toBeLessThanOrEqual(45);
            expect(messages.main_manifest_default_title.message).toBe("Dtool");
        }
    });

    it.each(["chrome", "edge", "firefox"])("keeps %s host permissions independent from upstream services", browser => {
        const manifest = JSON.parse(readText(`../../dtool-adapter/${browser}/resources/manifest.json`));
        expect(manifest.host_permissions.join("\n")).not.toMatch(/baiy\.org|dtool\.dev/);
    });

    it("uses the same-origin web proxy", () => {
        expect(proxy.defaultProxyUrl).toBe("/api/proxy");
    });

    it("does not report usage to the upstream analytics service", () => {
        expect(readText("./block/Content.vue")).not.toMatch(/helper\/stat|report\(/);
    });

    it("does not load site analytics", () => {
        expect(readText("../../dtool-site/head.html")).not.toMatch(/googletagmanager|GOOGLE_ANALYTICS_ID/);
    });

    it("uses Dtool in the Tauri window title", () => {
        const config = readText("../../dtool-adapter/tauri/src-tauri/tauri.conf.template.json5");
        expect(config).toMatch(/"title": "Dtool - /);
    });
});
