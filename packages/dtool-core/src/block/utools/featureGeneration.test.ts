import {
    buildContentTriggerFeatures,
    buildLegacyDynamicFeatures,
    getFeatureKeywords,
} from "dtool-adapter-utools";
import {describe, expect, it} from "vitest";
import {locales, toolKeywords} from "@/buildDataTemp";

type DynamicCommand = string | {
    type: string,
    match?: string,
    label?: string,
}

type LocaleCode = "zh_CN" | "en"

const localeCodes: LocaleCode[] = ["zh_CN", "en"];

const localeDetail = (localeCode: LocaleCode): Record<string, { message: string }> => {
    return locales.detail[localeCode] as Record<string, { message: string }>;
};

const createTranslate = (localeCode: LocaleCode) => (key: string): string => {
    return localeDetail(localeCode)[key]?.message ?? key;
};

const forbiddenCommandCharacters = /[\\/:*?"<>|]/;

const expectValidCommandName = (value: string, context: string) => {
    expect(value.length, context).toBeGreaterThan(0);
    expect(value.length, context).toBeLessThanOrEqual(80);
    expect(value, context).not.toMatch(forbiddenCommandCharacters);
};

const parseKeywordMatcher = (commands: DynamicCommand[]): RegExp | null => {
    const keywordCommand = commands.find((command): command is {type: string, match?: string} => {
        return typeof command === "object" && command.type === "regex" && typeof command.match === "string";
    });
    if (!keywordCommand?.match) {
        return null;
    }

    return new RegExp(keywordCommand.match.slice(1, -2), "i");
};

const matchesKeyword = (commands: DynamicCommand[], keyword: string): boolean => {
    const normalizedKeyword = keyword.toLowerCase();
    return commands.some(command => {
        if (typeof command === "string") {
            return command.toLowerCase().includes(normalizedKeyword);
        }
        if (command.type !== "regex" || typeof command.match !== "string") {
            return false;
        }
        return new RegExp(command.match.slice(1, -2), "i").test(keyword);
    });
};

describe("utools feature generation", () => {
    const features = buildLegacyDynamicFeatures(createTranslate("zh_CN"));

    it("creates one uniquely coded entry for every tool feature", () => {
        expect(features).toHaveLength(toolKeywords.length);
        expect(new Set(features.map(feature => feature.code)).size).toBe(features.length);
    });

    it("keeps function commands within the uTools limit and produces valid regexes", () => {
        for (const feature of features) {
            const commands = feature.cmds as DynamicCommand[];
            const stringCommands = commands.filter(command => typeof command === "string");
            expect(stringCommands.length).toBeGreaterThan(0);
            expect(stringCommands.length).toBeLessThanOrEqual(5);

            const matcher = parseKeywordMatcher(commands);
            if (matcher) {
                expect(matcher.source).not.toBe("");
            }
        }
    });

    it("uses one unique display label for every generated feature", () => {
        const labels = features.map(feature => feature.description?.toLowerCase());
        expect(new Set(labels).size).toBe(features.length);
    });

    it("keeps function commands and fallback match terms disjoint per feature", () => {
        for (const feature of features) {
            const commands = feature.cmds as DynamicCommand[];
            const matcher = parseKeywordMatcher(commands);
            if (!matcher) {
                continue;
            }
            const stringCommands = commands.filter((command): command is string => typeof command === "string");
            for (const command of stringCommands) {
                expect(matcher.test(command), `${feature.code} duplicates ${command}`).toBe(false);
            }
        }
    });

    it.each(localeCodes)("keeps internal feature codes out of %s search commands", (localeCode) => {
        const localizedFeatures = buildLegacyDynamicFeatures(createTranslate(localeCode));

        for (const feature of localizedFeatures) {
            const keywords = getFeatureKeywords(feature.cmds);
            expect(keywords.some(keyword => keyword.startsWith("dtool-")), feature.code).toBe(false);
        }
    });

    it("keeps Dtool on the release main entry", () => {
        const matches = features.filter(feature => matchesKeyword(feature.cmds as DynamicCommand[], "Dtool"));
        expect(matches).toEqual([]);
    });

    it("limits json to the JSON feature", () => {
        const matches = features.filter(feature => matchesKeyword(feature.cmds as DynamicCommand[], "json"));
        expect(matches.map(feature => feature.code)).toEqual(["dtool-json-json-customize"]);
    });

    it.each([
        ["AES加密", "dtool-aes-encrypt-customize"],
        ["AES解密", "dtool-aes-decrypt-customize"],
        ["Base64编码", "dtool-base64-encoder-customize"],
    ])("matches the complete feature name %s", (keyword, expectedCode) => {
        const matches = features.filter(feature => matchesKeyword(feature.cmds as DynamicCommand[], keyword));
        expect(matches.map(feature => feature.code)).toEqual([expectedCode]);
    });

    it("removes shared generic feature words from commands and matchers", () => {
        for (const sharedKeyword of ["编码", "encrypt", "decrypt"]) {
            for (const feature of features) {
                expect(getFeatureKeywords(feature.cmds), feature.code).not.toContain(sharedKeyword);
            }
        }
    });

    it("keeps unique hash extension keywords in the exact regex matcher", () => {
        const hashFeature = features
            .find(feature => feature.code === "dtool-hash-hash-customize");
        const matcher = parseKeywordMatcher(hashFeature!.cmds as DynamicCommand[]);

        expect(matcher).not.toBeNull();
        expect(matcher!.test("sha512")).toBe(true);
        expect(matcher!.test("sm3")).toBe(true);
        expect(features.filter(feature => matchesKeyword(feature.cmds as DynamicCommand[], "sha512"))
            .map(feature => feature.code)).toEqual(["dtool-hash-hash-customize"]);
        expect(features.filter(feature => matchesKeyword(feature.cmds as DynamicCommand[], "sm3"))
            .map(feature => feature.code)).toEqual(["dtool-hash-hash-customize"]);
    });

    it.each(localeCodes)("uses uTools-compatible command names and labels in %s", (localeCode) => {
        const localizedFeatures = [
            ...buildLegacyDynamicFeatures(createTranslate(localeCode)),
            ...buildContentTriggerFeatures(createTranslate(localeCode)),
        ];

        for (const feature of localizedFeatures) {
            for (const command of feature.cmds as DynamicCommand[]) {
                if (typeof command === "string") {
                    expectValidCommandName(command, `${localeCode}: ${feature.code}`);
                } else if (command.label) {
                    expectValidCommandName(command.label, `${localeCode}: ${feature.code} label`);
                }
            }
        }
    });

    it("returns only active default keywords to the keyword editor", () => {
        const localizedFeatures = buildLegacyDynamicFeatures(createTranslate("zh_CN"));
        const featureMap = new Map(localizedFeatures.map(feature => [feature.code, feature]));
        const jsonKeywords = getFeatureKeywords(featureMap.get("dtool-json-json-customize")!.cmds);
        const serializeKeywords = getFeatureKeywords(featureMap.get("dtool-serialize-serialize-customize")!.cmds);
        const configConvertKeywords = getFeatureKeywords(featureMap.get("dtool-configConvert-configConvert-customize")!.cmds);

        expect(jsonKeywords).toContain("json");
        expect(serializeKeywords).not.toContain("json");
        expect(configConvertKeywords).not.toContain("json");
        expect(jsonKeywords.some(keyword => keyword.startsWith("dtool-"))).toBe(false);
    });
});
