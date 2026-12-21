import { getTool, tools } from "dtool-config";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    buildAllFeatureItems,
    buildContentTriggerFeatures,
    buildLegacyDynamicFeatures,
    getFeatureKeywords,
    legacyMainFeature,
    releaseFeatures,
    runtime,
} from "dtool-adapter-utools";

type DynamicFeature = {
    code: string,
    description?: string,
    explain?: string,
    platform?: string | string[],
    icon?: string,
    mainHide?: boolean,
    mainPush?: boolean,
    cmds: unknown,
};

const translate = (key: string) => `zh_CN:${key}`;

const cloneFeature = (feature: DynamicFeature): DynamicFeature => {
    return JSON.parse(JSON.stringify(feature)) as DynamicFeature;
};

const sortFeatures = (features: DynamicFeature[]) => {
    return [...features].sort((left, right) => left.code.localeCompare(right.code));
};

const createUtoolsEnvironment = (initialFeatures: DynamicFeature[] = []) => {
    const features = new Map(initialFeatures.map(item => [item.code, cloneFeature(item)]));
    const utools = {
        getFeatures: vi.fn(() => [...features.values()].map(cloneFeature)),
        setFeature: vi.fn((feature: DynamicFeature): boolean | void => {
            features.set(feature.code, cloneFeature(feature));
        }),
        removeFeature: vi.fn((code: string) => features.delete(code)),
        onPluginEnter: vi.fn(),
        showMainWindow: vi.fn(),
        shellOpenExternal: vi.fn(),
    };
    const windowTranslate = (key: string, _values: unknown[] = [], locale = "zh_CN") => `${locale}:${key}`;
    vi.stubGlobal("window", { utools, $t: windowTranslate });

    return { features, utools };
};

const createInitializer = (featureConfigurationMode: string | null = "minimal") => {
    const storedValues = new Map<string, unknown>();
    if (featureConfigurationMode) {
        storedValues.set("utools_feature_configuration_mode", featureConfigurationMode);
    }
    const storage = {
        get: vi.fn((key: string, defaultValue: unknown) => storedValues.get(key) ?? defaultValue),
        setNoVersion: vi.fn((key: string, value: unknown, _expiry: number) => storedValues.set(key, value)),
    };
    return {
        initializer: {
            storage: () => storage,
            push: vi.fn(),
        },
        storage,
    };
};

const allToolFeatures = tools.flatMap(tool => tool.features);
const featureConfigurationModeKey = "utools_feature_configuration_mode";

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("uTools keyword defaults", () => {
    it("detects both uTools and ZTools hosts", () => {
        vi.stubGlobal("window", {ztools: {}});
        vi.stubGlobal("navigator", {userAgent: "ZTools"});
        expect(runtime.is()).toBe(true);

        vi.stubGlobal("window", {});
        vi.stubGlobal("navigator", {userAgent: `Mozilla/5.0 uTools/8.0`});
        expect(runtime.is()).toBe(true);

        vi.stubGlobal("window", {});
        vi.stubGlobal("navigator", {userAgent: "Mozilla/5.0 Chrome/140"});
        expect(runtime.is()).toBe(false);
    });

    it("keeps the release manifest limited to the main entry", () => {
        expect(releaseFeatures).toEqual([{
            code: "dtool",
            description: "Dtool - 程序开发常用工具（增强版）",
            explain: "Dtool - 程序开发常用工具（增强版）",
            cmds: ["Dtool", "dtools", "程序开发常用工具"],
        }]);
    });

    it("enables every searchable feature on first install without content triggers", () => {
        const { features, utools } = createUtoolsEnvironment();
        const { initializer, storage } = createInitializer(null);

        runtime.initialize(initializer as any);

        expect(features.size).toBe(allToolFeatures.length);
        expect([...features.keys()].some(code => code.endsWith("-content"))).toBe(false);
        expect(utools.setFeature).toHaveBeenCalledTimes(allToolFeatures.length);
        expect(utools.removeFeature).not.toHaveBeenCalled();
        expect(storage.setNoVersion)
            .toHaveBeenCalledWith(featureConfigurationModeKey, "search", 0);
    });

    it("migrates legacy feature codes while preserving custom keyword commands", () => {
        const legacyFeature = {
            code: "ctool-hash-hash-customize",
            explain: "legacy hash",
            platform: ["darwin", "win32", "linux"],
            cmds: ["legacy-hash-keyword"],
        };
        const { features, utools } = createUtoolsEnvironment([
            legacyFeature,
            {...legacyMainFeature, cmds: ["legacy-main-keyword"]},
        ]);
        const { initializer } = createInitializer("custom");

        runtime.initialize(initializer as any);

        expect(features.has("dtool-hash-hash-customize")).toBe(true);
        expect(features.get("dtool-hash-hash-customize")?.cmds).toEqual(["legacy-hash-keyword"]);
        expect(features.has("ctool-hash-hash-customize")).toBe(false);
        expect(features.has("Ctool")).toBe(false);
        expect(utools.setFeature).toHaveBeenCalledWith(expect.objectContaining({
            code: "dtool-hash-hash-customize",
            cmds: ["legacy-hash-keyword"],
        }));
    });

    it("migrates the legacy SQL parameter filling feature to SQL generation", () => {
        const legacyFeature = {
            code: "dtool-sqlFillParameter-sqlFillParameter-customize",
            explain: "legacy sql fill",
            platform: ["darwin", "win32", "linux"],
            cmds: ["legacy-sql-keyword"],
        };
        const { features } = createUtoolsEnvironment([legacyFeature]);
        const { initializer } = createInitializer("custom");

        runtime.initialize(initializer as any);

        expect(features.has("dtool-sqlGenerate-sqlGenerate-customize")).toBe(true);
        expect(features.has("dtool-sqlFillParameter-sqlFillParameter-customize")).toBe(false);
        expect(features.get("dtool-sqlGenerate-sqlGenerate-customize")?.cmds).toEqual(["legacy-sql-keyword"]);
    });

    it("synchronizes missing generated features when search mode is already configured", () => {
        const existingFeature = buildLegacyDynamicFeatures(translate)[0];
        const { features, utools } = createUtoolsEnvironment([existingFeature]);
        const { initializer } = createInitializer("search");

        runtime.initialize(initializer as any);

        expect(features.size).toBe(allToolFeatures.length);
        expect(features.has(existingFeature.code)).toBe(true);
        expect(utools.setFeature).toHaveBeenCalledTimes(allToolFeatures.length - 1);
    });

    it("restores missing content triggers when all mode is already configured", () => {
        const existingFeature = buildLegacyDynamicFeatures(translate)[0];
        const { features, utools } = createUtoolsEnvironment([existingFeature]);
        const { initializer } = createInitializer("all");
        const contentTriggerCount = buildContentTriggerFeatures(translate).length;

        runtime.initialize(initializer as any);

        expect(features.size).toBe(allToolFeatures.length + contentTriggerCount);
        expect([...features.keys()].filter(code => code.endsWith("-content"))).toHaveLength(contentTriggerCount);
        expect(utools.setFeature).toHaveBeenCalledTimes(allToolFeatures.length + contentTriggerCount - 1);
    });

    it.each(["search", "all"] as const)("rebuilds fresh default commands in %s mode", (mode) => {
        const expectedFeature = buildLegacyDynamicFeatures(translate)[0];
        const existingFeature: DynamicFeature = {
            ...expectedFeature,
            cmds: ["stale-generic-keyword", "dtool-stale-keyword"],
        };
        const { features } = createUtoolsEnvironment([existingFeature]);
        const { initializer } = createInitializer(mode);

        runtime.initialize(initializer as any);

        const freshCommands = features.get(existingFeature.code)?.cmds;
        expect(freshCommands).toEqual(expectedFeature.cmds);
        expect(getFeatureKeywords(freshCommands)).not.toContain("stale-generic-keyword");
        expect(getFeatureKeywords(freshCommands)).not.toContain("dtool-stale-keyword");
    });

    it("replaces old generated keywords when no configuration mode was stored", () => {
        const existingFeature: DynamicFeature = {
            ...buildLegacyDynamicFeatures(translate)[0],
            cmds: ["stale-generic-keyword", "dtool-stale-keyword"],
        };
        const { features } = createUtoolsEnvironment([existingFeature]);
        const { initializer, storage } = createInitializer(null);

        runtime.initialize(initializer as any);

        expect(features.size).toBe(allToolFeatures.length);
        expect(getFeatureKeywords(features.get(existingFeature.code)?.cmds)).not.toContain("stale-generic-keyword");
        expect(getFeatureKeywords(features.get(existingFeature.code)?.cmds)).not.toContain("dtool-stale-keyword");
        expect(storage.setNoVersion)
            .toHaveBeenCalledWith(featureConfigurationModeKey, "search", 0);
    });

    it("keeps explicit custom configurations untouched on startup", () => {
        const existingFeature = buildLegacyDynamicFeatures(translate)[0];
        const { features, utools } = createUtoolsEnvironment([existingFeature]);
        const { initializer } = createInitializer("custom");

        runtime.initialize(initializer as any);

        expect([...features.values()]).toEqual([existingFeature]);
        expect(utools.setFeature).not.toHaveBeenCalled();
        expect(utools.removeFeature).not.toHaveBeenCalled();
    });

    it("writes both current description and legacy explain fields", () => {
        const features = [
            ...buildLegacyDynamicFeatures(translate),
            ...buildContentTriggerFeatures(translate),
        ];

        for (const feature of features) {
            expect(feature.description, feature.code).toBe(feature.explain);
            expect(feature.description, feature.code).not.toBe("");
        }
    });

    it("builds non-empty default search terms for every generated feature", () => {
        const featureItems = buildAllFeatureItems(translate);

        expect(featureItems).toHaveLength(allToolFeatures.length);
        expect(featureItems.every(item => item.cmds.length > 0)).toBe(true);
    });

    it("adds an exact keyword match for search terms beyond the five string commands", () => {
        const keywordTranslate = (key: string) => key === "tool_hash_hash_keywords"
            ? "md5,sha1,sha256,sha512,sm3"
            : key.endsWith("_keywords") ? "" : translate(key);
        const hashFeature = buildLegacyDynamicFeatures(keywordTranslate)
            .find(feature => feature.code === "dtool-hash-hash-customize");
        const keywordMatch = (hashFeature?.cmds as {type: string, match?: string}[])
            .find(command => command.type === "regex");

        expect(keywordMatch?.match).toContain("sha512");
        expect(keywordMatch?.match).toContain("sm3");
    });

    it("returns generated matching keywords to the keyword configuration UI", () => {
        const keywordTranslate = (key: string) => key === "tool_hash_hash_keywords"
            ? "md5,sha1,sha256,sha512,sm3"
            : key.endsWith("_keywords") ? "" : translate(key);
        const hashFeature = buildLegacyDynamicFeatures(keywordTranslate)
            .find(feature => feature.code === "dtool-hash-hash-customize");
        createUtoolsEnvironment([hashFeature!]);
        const { initializer } = createInitializer("custom");

        runtime.initialize(initializer as any);

        const keywords = runtime.getFeatures().get(getTool("hash").getFeature("hash"));
        expect(keywords).toEqual(expect.arrayContaining(["sha512", "sm3"]));
        expect(keywords).not.toContain("dtool-hash");
    });

    it("normalizes forbidden characters in keyword match expressions", () => {
        const keywordTranslate = (key: string) => key === "tool_arm_hexToArm_keywords"
            ? "a,b,c,d,e,ARM/HEX"
            : key.endsWith("_keywords") ? "" : translate(key);
        const armFeature = buildLegacyDynamicFeatures(keywordTranslate)
            .find(feature => feature.code === "dtool-arm-hexToArm-customize");
        const keywordMatch = (armFeature?.cmds as {type: string, match?: string}[])
            .find(command => command.type === "regex");

        expect(keywordMatch?.match).toContain("arm hex");
        expect(keywordMatch?.match).not.toContain("arm\\/hex");
    });

    it("preserves a minimal configuration across later launches", () => {
        const { features, utools } = createUtoolsEnvironment();
        const { initializer } = createInitializer("minimal");

        runtime.initialize(initializer as any);

        expect(features.size).toBe(0);
        expect(utools.setFeature).not.toHaveBeenCalled();
        expect(utools.removeFeature).not.toHaveBeenCalled();
    });

    it.each([75, 80, 85, 87, 89])(
        "preserves an existing %s-feature historical configuration on startup",
        (featureCount) => {
            const existingFeatures = Array.from({length: featureCount}, (_, index) => ({
                code: index === 0 ? "Dtool" : `dtool-legacy-${index}-customize`,
                explain: `legacy-${index}`,
                platform: ["darwin", "win32", "linux"],
                cmds: [`legacy-${index}`],
            }));
            const { features, utools } = createUtoolsEnvironment(existingFeatures);
            const { initializer, storage } = createInitializer(null);

            runtime.initialize(initializer as any);

            expect([...features.values()]).toEqual(existingFeatures);
            expect(utools.setFeature).not.toHaveBeenCalled();
            expect(utools.removeFeature).not.toHaveBeenCalled();
            expect(storage.setNoVersion)
                .toHaveBeenCalledWith(featureConfigurationModeKey, "custom", 0);
        },
    );

    it("enables every text entry and the four opt-in content triggers", () => {
        const { features } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);

        runtime.enableAllFeatures();

        expect(features.size).toBe(allToolFeatures.length + 4);
        expect(features.has("Dtool")).toBe(false);
        expect([...features.values()].every(feature => Array.isArray(feature.platform))).toBe(true);

        const contentFeatures = [...features.values()]
            .filter(feature => feature.code.endsWith("-content"));
        expect(contentFeatures.map(feature => feature.code).sort()).toEqual([
            "dtool-ip-ip-content",
            "dtool-qrCode-generate-content",
            "dtool-time-timestamp-content",
            "dtool-unicode-decoder-content",
        ]);
        expect(contentFeatures.find(feature => feature.code === "dtool-ip-ip-content")?.cmds)
            .toEqual([expect.objectContaining({type: "regex"})]);
        expect(contentFeatures.find(feature => feature.code === "dtool-qrCode-generate-content")?.cmds)
            .toEqual([expect.objectContaining({type: "over"})]);
    });

    it("keeps content triggers enabled when saving text keywords", () => {
        const { features } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        runtime.enableAllFeatures();
        const contentFeatureCodes = buildContentTriggerFeatures(translate).map(feature => feature.code);

        runtime.setFeatures([{
            feature: allToolFeatures[0],
            cmds: ["manual-keyword"],
        }]);

        expect(features.size).toBe(1 + contentFeatureCodes.length);
        expect(contentFeatureCodes.every(code => features.has(code))).toBe(true);
        expect((features.get(`dtool-${allToolFeatures[0].getKey()}-customize`)?.cmds as unknown[])[0])
            .toBe("manual-keyword");
    });

    it("applies custom keywords beyond the five function command slots through regex matching", () => {
        const { features } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        const feature = allToolFeatures[0];

        runtime.setFeatures([{
            feature,
            cmds: ["one", "two", "three", "four", "five", "six"],
        }]);

        const savedCommands = features.get(`dtool-${feature.getKey()}-customize`)?.cmds as unknown[];
        const stringCommands = savedCommands.filter((command): command is string => typeof command === "string");
        const keywordMatcher = savedCommands.find((command): command is {type: string, match: string} => {
            return typeof command === "object"
                && command !== null
                && (command as {type?: unknown}).type === "regex"
                && typeof (command as {match?: unknown}).match === "string";
        });

        expect(stringCommands).toEqual(["one", "two", "three", "four", "five"]);
        expect(keywordMatcher).toBeDefined();
        expect(new RegExp(keywordMatcher!.match.slice(1, -2), "i").test("six")).toBe(true);
    });

    it("does not re-add removed default keywords when saving a custom configuration", () => {
        const { features } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        const feature = getTool("hash").getFeature("hash");

        runtime.setFeatures([{feature, cmds: ["manual-keyword"]}]);

        expect(features.get(`dtool-${feature.getKey()}-customize`)?.cmds).toEqual(["manual-keyword"]);
    });

    it("restores minimal mode only after an explicit action", () => {
        const managedFeatures: DynamicFeature[] = [
            ...buildLegacyDynamicFeatures(translate).slice(0, 2),
            {...legacyMainFeature, cmds: ["manually-changed-main"]},
            ...buildContentTriggerFeatures(translate),
        ];
        const unmanagedFeature: DynamicFeature = {
            code: "manual-unmanaged-feature",
            explain: "keep me",
            platform: "darwin",
            icon: "manual-icon",
            cmds: [{type: "over", label: "manual"}],
        };
        const { features } = createUtoolsEnvironment([...managedFeatures, unmanagedFeature]);
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);

        runtime.resetFeatures();

        expect([...features.values()]).toEqual([unmanagedFeature]);
    });

    it("skips writes when the requested keyword configuration is unchanged", () => {
        const existingFeature = buildLegacyDynamicFeatures(translate)[0];
        const { utools } = createUtoolsEnvironment([existingFeature]);
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);

        runtime.setFeatures([{
            feature: allToolFeatures[0],
            cmds: runtime.getFeatures().get(allToolFeatures[0]) || [],
        }]);

        expect(utools.setFeature).not.toHaveBeenCalled();
        expect(utools.removeFeature).not.toHaveBeenCalled();
    });

    it("rolls back the complete feature snapshot when setFeature returns false", () => {
        const existingFeature: DynamicFeature = {
            ...buildLegacyDynamicFeatures(translate)[0],
            platform: "darwin",
            icon: "old-icon",
            mainHide: true,
            mainPush: false,
            cmds: ["old-keyword"],
        };
        const unmanagedFeature: DynamicFeature = {
            code: "manual-unmanaged-feature",
            explain: "keep me",
            platform: "linux",
            cmds: ["manual"],
        };
        const { features, utools } = createUtoolsEnvironment([existingFeature, unmanagedFeature]);
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        utools.setFeature
            .mockImplementationOnce((feature: DynamicFeature) => {
                features.set(feature.code, cloneFeature(feature));
            })
            .mockImplementationOnce(() => false);

        expect(() => runtime.setFeatures([
            {feature: allToolFeatures[0], cmds: ["changed-keyword"]},
            {feature: allToolFeatures[1], cmds: ["new-keyword"]},
        ])).toThrow("Failed to set uTools feature");

        expect([...features.values()]).toEqual([existingFeature, unmanagedFeature]);
    });

    it("rolls back removed entries when removeFeature returns false", () => {
        const existingFeatures = buildLegacyDynamicFeatures(translate).slice(0, 2);
        const unmanagedFeature: DynamicFeature = {
            code: "manual-unmanaged-feature",
            explain: "keep me",
            platform: "linux",
            cmds: ["manual"],
        };
        const { features, utools } = createUtoolsEnvironment([...existingFeatures, unmanagedFeature]);
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        utools.removeFeature
            .mockImplementationOnce((code: string) => features.delete(code))
            .mockImplementationOnce(() => false);

        expect(() => runtime.resetFeatures()).toThrow("Failed to remove uTools feature");

        expect(sortFeatures([...features.values()]))
            .toEqual(sortFeatures([...existingFeatures, unmanagedFeature]));
    });

    it("treats a successful API response with an incomplete read-back as a failure", () => {
        const { features, utools } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        utools.setFeature.mockImplementationOnce(() => undefined);

        expect(() => runtime.setFeatures([
            {feature: allToolFeatures[0], cmds: ["not-persisted"]},
        ])).toThrow("verification failed");

        expect(features.size).toBe(0);
    });

    it("reports a rollback failure instead of claiming success", () => {
        const existingFeatures = buildLegacyDynamicFeatures(translate).slice(0, 2);
        const { features, utools } = createUtoolsEnvironment(existingFeatures);
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        utools.removeFeature
            .mockImplementationOnce((code: string) => features.delete(code))
            .mockImplementationOnce(() => false);
        utools.setFeature.mockImplementation(() => false);

        expect(() => runtime.resetFeatures()).toThrow("Failed to roll back");
        expect(features.size).toBe(1);
    });

    it.each(buildContentTriggerFeatures(translate))(
        "routes the opt-in content trigger $code to its tool feature",
        (contentFeature) => {
            const { utools } = createUtoolsEnvironment();
            const { initializer, storage } = createInitializer();
            runtime.initialize(initializer as any);
            const onPluginEnter = utools.onPluginEnter.mock.calls[0][0];
            const command = (contentFeature.cmds as {type: string}[])[0];
            const [, toolName, featureName] = contentFeature.code.split("-");

            onPluginEnter({
                code: contentFeature.code,
                type: command.type,
                payload: "content-payload",
            });

            expect(storage.setNoVersion)
                .toHaveBeenCalledWith("_temp_input_storage", "content-payload", 10);
            expect(initializer.push).toHaveBeenCalledWith(
                getTool(toolName as any).getFeature(featureName).getRouter(),
                expect.objectContaining({_t: expect.any(String)}),
            );
        },
    );

    it("does not treat a keyword regex match as tool input", () => {
        const { utools } = createUtoolsEnvironment();
        const { initializer, storage } = createInitializer();
        runtime.initialize(initializer as any);
        const onPluginEnter = utools.onPluginEnter.mock.calls[0][0];

        onPluginEnter({
            code: "dtool-hash-hash-customize",
            type: "regex",
            payload: "sha512",
        });

        expect(storage.setNoVersion).not.toHaveBeenCalledWith(
            "_temp_input_storage",
            "sha512",
            10,
        );
        expect(initializer.push).toHaveBeenCalledWith(
            getTool("hash").getFeature("hash").getRouter(),
            expect.objectContaining({_t: expect.any(String)}),
        );
    });

    it("routes every generated feature code to its declared tool route", () => {
        const { utools } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        const onPluginEnter = utools.onPluginEnter.mock.calls[0][0];

        for (const feature of allToolFeatures) {
            initializer.push.mockClear();
            onPluginEnter({
                code: `dtool-${feature.getKey()}-customize`,
                type: "text",
                payload: "keyword",
            });

            expect(initializer.push, feature.getKey()).toHaveBeenCalledWith(
                feature.getRouter(),
                expect.objectContaining({
                    keyword: "keyword",
                    _t: expect.any(String),
                }),
            );
        }
    });

    it("routes repeated entries to the same feature with a fresh navigation nonce", () => {
        const { utools } = createUtoolsEnvironment();
        const { initializer } = createInitializer();
        runtime.initialize(initializer as any);
        const onPluginEnter = utools.onPluginEnter.mock.calls[0][0];
        vi.spyOn(Math, "random").mockReturnValueOnce(0.1).mockReturnValueOnce(0.2);

        for (let index = 0; index < 2; index++) {
            onPluginEnter({
                code: "dtool-hash-hash-customize",
                type: "text",
                payload: "hash",
            });
        }

        expect(initializer.push).toHaveBeenCalledTimes(2);
        expect(initializer.push.mock.calls[0][1]).toMatchObject({_t: "0.1", keyword: "hash"});
        expect(initializer.push.mock.calls[1][1]).toMatchObject({_t: "0.2", keyword: "hash"});
    });
});
