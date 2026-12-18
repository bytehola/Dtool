import {readFileSync} from "node:fs";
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

    it("uses Dtool in the uTools manifest", () => {
        const manifest = JSON.parse(readText("../../ctool-adapter/utools/resources/plugin.json"));
        expect(manifest.pluginName).toBe("Dtool");
    });

    it.each(["chrome", "edge", "firefox"])("uses Dtool in %s locales", browser => {
        for (const locale of ["en", "zh_CN"]) {
            const messages = JSON.parse(readText(
                `../../ctool-adapter/${browser}/resources/_locales/${locale}/messages.json`,
            ));
            expect(messages.main_manifest_name.message).toMatch(/^Dtool - /);
            expect(messages.main_manifest_name.message.length).toBeLessThanOrEqual(45);
            expect(messages.main_manifest_default_title.message).toBe("Dtool");
        }
    });

    it("uses Dtool in the Tauri window title", () => {
        const config = readText("../../ctool-adapter/tauri/src-tauri/tauri.conf.template.json5");
        expect(config).toMatch(/"title": "Dtool - /);
    });
});
