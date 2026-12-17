import { FeatureInterface, tools } from "ctool-config";
import { CustomCmd, customCmds } from "./config";

export type FeatureItem = {
    feature: FeatureInterface,
    cmds: string[],
};

export type UtoolsFeature = {
    code: string,
    description?: string,
    explain?: string,
    platform?: "darwin" | "win32" | "linux" | ("darwin" | "win32" | "linux")[],
    cmds: (string | (CustomCmd & {label: string}))[],
};

export type UtoolsFeatureSnapshot = {
    code: string,
    description?: string,
    explain?: string,
    platform?: string | string[],
    icon?: string,
    mainHide?: boolean,
    mainPush?: boolean,
    cmds: unknown,
};

export type Translate = (key: string) => string;

export const primaryFeature: UtoolsFeature = {
    code: "ctool",
    description: "程序开发常用工具（增强版）",
    explain: "程序开发常用工具（增强版）",
    cmds: ["ctool", "ctools", "ctool plus", "ctools-plus", "程序开发常用工具"],
};

export const releaseFeatures: UtoolsFeature[] = [primaryFeature];

export const legacyMainFeature: UtoolsFeature = {
    code: "Ctool",
    description: "ctool - 程序开发常用工具",
    explain: "ctool - 程序开发常用工具",
    cmds: ["Ctool"],
};

export const isCustomizeFeatureCode = (code: string): boolean => {
    return code.startsWith("ctool-") && code.endsWith("-customize");
};

const getFeatureExplanation = (feature: FeatureInterface, translate: Translate): string => {
    return `${feature.tool.isSimple() ? "" : translate(`tool_${feature.tool.name}`) + " - "}${translate(`tool_${feature.tool.name}_${feature.name}`)}`;
};

const forbiddenCommandCharacterPattern = /[\\/:*?"<>|]/;
const forbiddenCommandCharacters = /[\\/:*?"<>|]/g;

const normalizeSearchTerms = (terms: string[]): string[] => {
    return [...new Set(
        terms
            .map(term => term.trim().toLowerCase())
            .filter(term => term !== ""),
    )];
};

const replaceControlCharacters = (value: string): string => {
    return [...value].map(character => {
        const codePoint = character.codePointAt(0) ?? 0;
        return codePoint < 32 || (codePoint >= 127 && codePoint <= 159) ? " " : character;
    }).join("");
};

const toCommandName = (value: string): string => {
    return replaceControlCharacters(value)
        .replace(/=>|->/g, " to ")
        .replace(forbiddenCommandCharacters, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase()
        .slice(0, 80);
};

const normalizeCommands = (commands: string[]): string[] => {
    return normalizeSearchTerms(commands.map(toCommandName));
};

const escapeRegExp = (value: string): string => {
    return value
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replaceAll("/", "\\/");
};

const buildFeatureSearchTerms = (feature: FeatureInterface, translate: Translate): string[] => {
    const featureExplanation = getFeatureExplanation(feature, translate);
    const localizedFeature = translate(`tool_${feature.tool.name}_${feature.name}`);
    const keywordCommands = translate(`tool_${feature.tool.name}_${feature.name}_keywords`)
        .split(",");

    return normalizeSearchTerms([
        featureExplanation,
        feature.tool.name,
        feature.name,
        localizedFeature,
        ...keywordCommands,
        translate(`tool_${feature.tool.name}`),
        feature.tool.isSimple() ? `ctool-${feature.tool.name}` : `ctool-${feature.tool.name}-${feature.name}`,
    ]);
};

export const buildFeatureCommands = (feature: FeatureInterface, translate: Translate): string[] => {
    // uTools 当前最多使用每个功能的前 5 个字符串指令。先放功能名称，再补充实际搜索词。
    return normalizeSearchTerms(
        buildFeatureSearchTerms(feature, translate).map(toCommandName),
    ).slice(0, 5);
};

export const buildAllFeatureItems = (translate: Translate): FeatureItem[] => {
    const features: FeatureItem[] = [];
    tools.forEach(tool => {
        tool.features.forEach(feature => {
            features.push({
                feature,
                cmds: buildFeatureCommands(feature, translate),
            });
        });
    });
    return features;
};

export const buildContentTriggerFeatures = (translate: Translate): UtoolsFeature[] => {
    return [...customCmds].map(([feature, cmds]) => {
        const explain = getFeatureExplanation(feature, translate);
        return {
            code: `ctool-${feature.getKey()}-content`,
            description: explain,
            explain,
            platform: ["darwin", "win32", "linux"],
            cmds: cmds.map(cmd => ({...cmd, label: toCommandName(explain)})),
        };
    });
};

const contentTriggerFeatureCodes = new Set(
    [...customCmds.keys()].map(feature => `ctool-${feature.getKey()}-content`),
);

export const isContentTriggerFeatureCode = (code: string): boolean => {
    return contentTriggerFeatureCodes.has(code);
};

export const toCustomizeFeature = ({ feature, cmds }: FeatureItem, translate: Translate): UtoolsFeature => {
    const stringCommands = normalizeCommands(cmds);
    const normalizedStringCommands = new Set(stringCommands);
    const extraSearchTerms = normalizeSearchTerms([
        ...cmds,
        ...buildFeatureSearchTerms(feature, translate),
    ]).filter(term => forbiddenCommandCharacterPattern.test(term)
        || !normalizedStringCommands.has(term));
    const explanation = getFeatureExplanation(feature, translate);

    return {
        code: `ctool-${feature.getKey()}-customize`,
        description: explanation,
        explain: explanation,
        platform: ["darwin", "win32", "linux"],
        cmds: [
            ...stringCommands,
            ...(
                extraSearchTerms.length > 0
                    ? [{
                        type: "regex" as const,
                        label: toCommandName(explanation),
                        match: `/^(?:${extraSearchTerms.map(escapeRegExp).join("|")})$/i`,
                    }]
                    : []
            ),
        ],
    };
};

export const buildLegacyDynamicFeatures = (translate: Translate): UtoolsFeature[] => {
    return buildAllFeatureItems(translate).map(item => toCustomizeFeature(item, translate));
};

export const getStringCommands = (cmds: unknown): string[] => {
    if (!Array.isArray(cmds)) {
        return [];
    }
    return cmds.filter((item): item is string => typeof item === "string");
};

export const isLegacyMainFeature = (feature: UtoolsFeatureSnapshot): boolean => {
    return feature.code === legacyMainFeature.code;
};
