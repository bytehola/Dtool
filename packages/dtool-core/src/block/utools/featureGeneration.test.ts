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

    it("returns no duplicate display labels for the json keyword", () => {
        const matches = features.filter(feature => matchesKeyword(feature.cmds as DynamicCommand[], "json"));
        expect(matches.some(feature => feature.code === "dtool-json-json-customize")).toBe(true);
        expect(new Set(matches.map(feature => feature.description)).size).toBe(matches.length);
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

    it.each(localeCodes)("matches every declared %s keyword", (localeCode) => {
        const localizedFeatures = buildLegacyDynamicFeatures(createTranslate(localeCode));
        const featureMap = new Map(localizedFeatures.map(feature => [feature.code, feature]));
        const currentLocale = localeDetail(localeCode);

        for (const keywordItem of toolKeywords) {
            const toolKey = `tool_${keywordItem.name}`;
            const featureKey = `tool_${keywordItem.name}_${keywordItem.feature}`;
            const keywordKey = `${featureKey}_keywords`;
            const expectedKeywords = [
                keywordItem.name,
                keywordItem.feature,
                currentLocale[toolKey]?.message,
                currentLocale[featureKey]?.message,
                ...(currentLocale[keywordKey]?.message ?? "").split(","),
            ].filter((keyword): keyword is string => Boolean(keyword?.trim()));

            const feature = featureMap.get(`dtool-${keywordItem.name}-${keywordItem.feature}-customize`);
            expect(feature, `missing feature ${keywordItem.name}-${keywordItem.feature}`).toBeDefined();

            const commands = feature!.cmds as DynamicCommand[];
            const stringCommands = new Set(commands
                .filter((command): command is string => typeof command === "string")
                .map(command => command.toLowerCase()));
            const matcher = parseKeywordMatcher(commands);

            for (const keyword of expectedKeywords) {
                const normalizedKeyword = keyword.trim().toLowerCase();
                expect(
                    stringCommands.has(normalizedKeyword) || matcher?.test(normalizedKeyword),
                    `keyword not matched for ${localeCode}: ${keywordItem.name}-${keywordItem.feature} -> ${keyword}`,
                ).toBe(true);
            }
        }
    });

    it.each(localeCodes)("exposes every generated %s keyword to the keyword editor", (localeCode) => {
        const localizedFeatures = buildLegacyDynamicFeatures(createTranslate(localeCode));
        const featureMap = new Map(localizedFeatures.map(feature => [feature.code, feature]));
        const currentLocale = localeDetail(localeCode);

        for (const keywordItem of toolKeywords) {
            const toolKey = `tool_${keywordItem.name}`;
            const featureKey = `tool_${keywordItem.name}_${keywordItem.feature}`;
            const keywordKey = `${featureKey}_keywords`;
            const expectedKeywords = [
                keywordItem.name,
                keywordItem.feature,
                currentLocale[toolKey]?.message,
                currentLocale[featureKey]?.message,
                ...(currentLocale[keywordKey]?.message ?? "").split(","),
            ].filter((keyword): keyword is string => Boolean(keyword?.trim()));

            const feature = featureMap.get(`dtool-${keywordItem.name}-${keywordItem.feature}-customize`);
            expect(feature).toBeDefined();

            const editableKeywords = new Set(getFeatureKeywords(feature!.cmds));
            for (const keyword of expectedKeywords) {
                expect(
                    editableKeywords.has(keyword.trim().toLowerCase()),
                    `keyword missing from editor for ${localeCode}: ${keywordItem.name}-${keywordItem.feature} -> ${keyword}`,
                ).toBe(true);
            }
        }
    });
});
