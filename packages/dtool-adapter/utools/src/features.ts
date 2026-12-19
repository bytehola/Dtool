import { FeatureInterface, tools } from "dtool-config";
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

type CustomizeFeatureOptions = {
    includeGeneratedKeywords?: boolean;
};

const MAX_FUNCTION_COMMANDS = 5;
const EXACT_KEYWORD_PATTERN_PREFIX = "/^(?:";
const EXACT_KEYWORD_PATTERN_SUFFIX = ")$/i";

export const primaryFeature: UtoolsFeature = {
    code: "dtool",
    description: "Dtool - 程序开发常用工具（增强版）",
    explain: "Dtool - 程序开发常用工具（增强版）",
    cmds: ["Dtool", "dtools", "程序开发常用工具"],
};

export const releaseFeatures: UtoolsFeature[] = [primaryFeature];

export const legacyMainFeature: UtoolsFeature = {
    // 旧版本入口只用于升级时清理，不注册为当前功能。
    code: "Ctool",
    description: "Ctool - 程序开发常用工具",
    explain: "Ctool - 程序开发常用工具",
    cmds: ["Ctool"],
};

export const isCustomizeFeatureCode = (code: string): boolean => {
    return code.startsWith("dtool-") && code.endsWith("-customize");
};

const getFeatureExplanation = (feature: FeatureInterface, translate: Translate): string => {
    return `${feature.tool.isSimple() ? "" : translate(`tool_${feature.tool.name}`) + " - "}${translate(`tool_${feature.tool.name}_${feature.name}`)}`;
};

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
        feature.tool.isSimple() ? `dtool-${feature.tool.name}` : `dtool-${feature.tool.name}-${feature.name}`,
    ]);
};

export const buildFeatureCommands = (feature: FeatureInterface, translate: Translate): string[] => {
    // uTools 当前最多使用每个功能的前 5 个字符串指令。先放功能名称，再补充实际搜索词。
    return normalizeSearchTerms(
        buildFeatureSearchTerms(feature, translate).map(toCommandName),
    ).slice(0, MAX_FUNCTION_COMMANDS);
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
            code: `dtool-${feature.getKey()}-content`,
            description: explain,
            explain,
            platform: ["darwin", "win32", "linux"],
            cmds: cmds.map(cmd => ({...cmd, label: toCommandName(explain)})),
        };
    });
};

const contentTriggerFeatureCodes = new Set(
    [...customCmds.keys()].map(feature => `dtool-${feature.getKey()}-content`),
);

const legacyCustomizeFeaturePrefix = "ctool-";
const legacyMainFeatureCode = "Ctool";
const renamedFeatureCodes = new Map([
    ["dtool-sqlFillParameter-sqlFillParameter-customize", "dtool-sqlGenerate-sqlGenerate-customize"],
]);

export const isLegacyManagedFeatureCode = (code: string): boolean => {
    return renamedFeatureCodes.has(code)
        || code === legacyMainFeatureCode
        || (code.startsWith(legacyCustomizeFeaturePrefix)
            && (code.endsWith("-customize") || code.endsWith("-content")));
};

export const toCurrentFeatureCode = (code: string): string | null => {
    const renamedCode = renamedFeatureCodes.get(code);
    if (renamedCode) {
        return renamedCode;
    }
    if (!code.startsWith(legacyCustomizeFeaturePrefix)) {
        return null;
    }
    const suffix = code.slice(legacyCustomizeFeaturePrefix.length);
    return suffix.endsWith("-customize") || suffix.endsWith("-content")
        ? `dtool-${suffix}`
        : null;
};

export const isContentTriggerFeatureCode = (code: string): boolean => {
    return contentTriggerFeatureCodes.has(code);
};

export const toCustomizeFeature = (
    { feature, cmds }: FeatureItem,
    translate: Translate,
    { includeGeneratedKeywords = true }: CustomizeFeatureOptions = {},
): UtoolsFeature => {
    const stringCommands = normalizeCommands(cmds).slice(0, MAX_FUNCTION_COMMANDS);
    const stringCommandSet = new Set(stringCommands);
    const searchTermSources = includeGeneratedKeywords
        ? [...cmds, ...buildFeatureSearchTerms(feature, translate)]
        : cmds;
    const extraSearchTerms = normalizeSearchTerms(
        searchTermSources.flatMap(term => {
            const normalizedTerm = toCommandName(term);
            if (normalizedTerm === "") {
                return [];
            }
            return normalizedTerm === term
                ? [normalizedTerm]
                : [normalizedTerm, term];
        }),
    ).filter(term => !stringCommandSet.has(term));
    const explanation = getFeatureExplanation(feature, translate);

    return {
        code: `dtool-${feature.getKey()}-customize`,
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
                        match: `${EXACT_KEYWORD_PATTERN_PREFIX}${extraSearchTerms.map(escapeRegExp).join("|")}${EXACT_KEYWORD_PATTERN_SUFFIX}`,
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

const parseExactKeywordPattern = (match: string): string[] => {
    if (!match.startsWith(EXACT_KEYWORD_PATTERN_PREFIX) || !match.endsWith(EXACT_KEYWORD_PATTERN_SUFFIX)) {
        return [];
    }
    const source = match.slice(
        EXACT_KEYWORD_PATTERN_PREFIX.length,
        -EXACT_KEYWORD_PATTERN_SUFFIX.length,
    );
    if (source === "") {
        return [];
    }

    const escapedTerms: string[] = [];
    let currentTerm = "";
    for (let index = 0; index < source.length; index++) {
        const character = source[index];
        if (character === "\\" && index + 1 < source.length) {
            currentTerm += character + source[index + 1];
            index++;
            continue;
        }
        if (character === "|") {
            escapedTerms.push(currentTerm);
            currentTerm = "";
            continue;
        }
        currentTerm += character;
    }
    escapedTerms.push(currentTerm);

    return escapedTerms
        .map(term => term.replace(/\\(.)/g, "$1"))
        .filter(term => term !== "");
};

export const getFeatureKeywords = (cmds: unknown): string[] => {
    if (!Array.isArray(cmds)) {
        return [];
    }
    const regexKeywords = cmds.flatMap(command => {
        if (
            command !== null
            && typeof command === "object"
            && (command as {type?: unknown}).type === "regex"
            && typeof (command as {match?: unknown}).match === "string"
        ) {
            return parseExactKeywordPattern((command as {match: string}).match);
        }
        return [];
    });
    return normalizeSearchTerms([
        ...getStringCommands(cmds),
        ...regexKeywords,
    ]);
};

export const isLegacyMainFeature = (feature: UtoolsFeatureSnapshot): boolean => {
    return feature.code === legacyMainFeature.code;
};
