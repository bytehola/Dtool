<template>
    <div class="dtool-page-option" style="margin-bottom: 5px" v-row="`1-1`">
        <Display>
            <Textarea :height="80" v-model="action.current.input" :placeholder="$t('regex_expression')" />
            <template #extra>
                <Align>
                    <Dropdown
                        :size="'small'"
                        :options="getCommonExpression()"
                        :placeholder="$t('regex_common')"
                        @select="value => (action.current.input += value)"
                    />
                    <Button
                        :size="'small'"
                        :type="'primary'"
                        @click="showReference = !showReference"
                        :text="$t(`main_ui_reference`)"
                    />
                    <span>|</span>
                    <Button :size="'small'" :loading="aiLoading" @click="showAiGenerate = true">✨ {{ $t('main_regex_ai_generate') }}</Button>
                    <Button :size="'small'" :loading="aiExplainLoading" @click="aiExplainRegex()">✨ {{ $t('main_regex_ai_explain') }}</Button>
                    <Button :size="'small'" @click="showRegexTestLab = true">✨ {{ $t('main_regex_test_lab') }}</Button>
                </Align>
            </template>
        </Display>
        <Display>
            <Textarea
                :disabled="action.current.is_delete"
                :height="80"
                v-model="action.current.replace"
                :placeholder="$t('main_regex_replace_content_hint')"
            />
            <template #extra>
                <Align>
                    <Bool border :size="'small'" v-model="action.current.is_delete" :label="$t('regex_delete')" />
                    <span style="font-size: 12px; color: var(--dtool-info-color);">{{ $t('main_regex_replace_mode_tip') }}</span>
                </Align>
            </template>
        </Display>
    </div>
    <HeightResize v-slot="{ height }" :append="['.dtool-page-option']" v-row="`1-1`">
        <Display>
            <Editor :height="height" v-model="action.current.content" :placeholder="$t('regex_input')" />
            <template #extra>
                <Align>
                    <Bool border :size="'small'" v-model="action.current.is_global" :label="$t('regex_global')" />
                    <Bool
                        border
                        :size="'small'"
                        v-model="action.current.is_ignore_case"
                        :label="$t('regex_ignore_case')"
                    />
                    <Bool border :size="'small'" v-model="action.current.is_multiline" :label="$t('regex_multiline')" />
                    <Bool border :size="'small'" v-model="action.current.is_dotall" :label="$t('regex_dotall')" />
                </Align>
            </template>
        </Display>
        <Editor :height="height" :model-value="output" :placeholder="$t('main_ui_output')" />
    </HeightResize>
    <ExtendPage v-model="showReference">
        <Reference />
    </ExtendPage>
    <!-- AI 生成正则弹窗 -->
    <Modal v-model="showAiGenerate" :title="$t('main_regex_ai_generate')" footer-type="normal" :loading="aiLoading" @ok="aiGenerateRegex()">
        <Textarea v-model="aiPromptText" :height="100" :placeholder="$t('main_regex_ai_generate_placeholder')" />
    </Modal>
    <!-- AI 解释结果弹窗 -->
    <Modal v-model="showAiExplain" :title="$t('main_regex_ai_explain_result')" width="70%">
        <Textarea :model-value="aiExplainText" :height="200" />
    </Modal>
    <Modal v-model="showRegexTestLab" :title="$t('main_regex_test_lab_title')" width="85%">
        <div class="dtool-regex-lab">
            <p class="dtool-regex-lab-description">{{ $t("main_regex_test_lab_description") }}</p>
            <Textarea
                v-model="testLabPrompt"
                :height="76"
                :placeholder="$t('main_regex_test_lab_placeholder')"
            />
            <div class="dtool-regex-lab-toolbar">
                <Align>
                    <span class="dtool-regex-lab-label">{{ $t("main_ai_thinking") }}</span>
                    <AiThinkingSelect v-model="reasoningEffort"/>
                </Align>
                <Align>
                    <Button
                        v-if="testLabLoading"
                        size="small"
                        :text="$t('main_regex_test_lab_stop')"
                        @click="stopRegexTestLab"
                    />
                    <Button
                        v-else
                        type="primary"
                        size="small"
                        :text="$t('main_regex_test_lab_generate')"
                        :disabled="testLabPrompt.trim() === ''"
                        @click="generateRegexTestLab"
                    />
                </Align>
            </div>

            <details v-if="testLabReasoning" class="dtool-regex-lab-reasoning" :open="testLabLoading">
                <summary>{{ $t("main_ai_thinking_process") }}</summary>
                <pre>{{ testLabReasoning }}</pre>
            </details>

            <pre v-if="testLabStream" class="dtool-regex-lab-stream">{{ testLabStream }}</pre>
            <div v-else-if="testLabLoading" class="dtool-regex-lab-waiting">
                {{ $t("main_regex_test_lab_waiting") }}
            </div>

            <template v-if="testLabPlan">
                <div class="dtool-regex-lab-pattern">
                    <div>
                        <span class="dtool-regex-lab-label">{{ $t("regex_expression") }}</span>
                        <code>{{ testLabPlan.pattern }}</code>
                    </div>
                    <Button size="small" type="primary" :text="$t('main_regex_test_lab_apply')" @click="applyRegexTestPlan"/>
                </div>
                <div class="dtool-regex-lab-results-title">{{ $t("main_regex_test_lab_cases") }}</div>
                <div class="dtool-regex-lab-results">
                    <div
                        v-for="(item, index) in testLabResults"
                        :key="`${index}-${item.input}`"
                        class="dtool-regex-lab-case"
                        :data-passed="item.passed ? 'y' : 'n'"
                    >
                        <div class="dtool-regex-lab-case-header">
                            <strong>#{{ index + 1 }} {{ item.description }}</strong>
                            <span>{{ item.passed ? $t("main_regex_test_lab_pass") : $t("main_regex_test_lab_fail") }}</span>
                        </div>
                        <code class="dtool-regex-lab-case-input">{{ item.input === "" ? '""' : item.input }}</code>
                        <div class="dtool-regex-lab-case-meta">
                            {{ $t("main_regex_test_lab_expected") }}: {{ item.shouldMatch }} ·
                            {{ $t("main_regex_test_lab_actual") }}: {{ item.actualMatch }}
                        </div>
                    </div>
                </div>
            </template>
        </div>
    </Modal>
</template>

<script lang="ts" setup>
import { initialize, useAction } from "@/store/action";
import { getCommonExpression } from "@/tools/regex/util";
import {onUnmounted, watch} from "vue";
import Reference from "./Reference.vue";
import Modal from "@/components/Modal.vue";
import useSetting from "@/store/setting";
import { chat, extractCode, streamChat } from "@/helper/llm";
import type {AiConfig, AiReasoningEffort, StreamResult} from "@/helper/llm";
import Message from "@/helper/message";
import AiThinkingSelect from "@/components/AiThinkingSelect.vue";
import {evaluateRegexTestPlanSafe, parseRegexTestPlan} from "./testLab";
import type {RegexTestPlan, RegexTestResult} from "./testLab";

const storeSetting = useSetting();

const action = useAction(
    await initialize(
        {
            input: "[\\dheo]",
            content: new Date().getFullYear() + " hello WORLD 你好世界",
            replace: "",
            is_global: true,
            is_ignore_case: true,
            is_multiline: false,
            is_dotall: false,
            is_delete: false,
        },
        { paste: false },
    ),
);

let output = $ref("");
const showReference = $ref(false);

// AI 相关状态
let showAiGenerate = $ref(false);
let showAiExplain = $ref(false);
let aiPromptText = $ref("");
let aiExplainText = $ref("");
let aiLoading = $ref(false);
let aiExplainLoading = $ref(false);
const showRegexTestLab = $ref(false);
const testLabPrompt = $ref("");
let testLabStream = $ref("");
let testLabReasoning = $ref("");
let testLabLoading = $ref(false);
let testLabPlan = $ref<RegexTestPlan | null>(null);
let testLabResults = $ref<RegexTestResult[]>([]);
const reasoningEffort = $ref<AiReasoningEffort>(storeSetting.items.ai_reasoning_effort);
let testLabController: AbortController | null = null;

const getAiConfig = (): AiConfig => ({
    provider: storeSetting.items.ai_provider,
    baseUrl: storeSetting.items.ai_base_url,
    apiKey: storeSetting.items.ai_api_key,
    model: storeSetting.items.ai_model,
    reasoningEffort: reasoningEffort,
});

const generateRegexTestLab = () => {
    const requirement = testLabPrompt.trim();
    if (requirement === "" || testLabLoading) {
        return;
    }
    const config = getAiConfig();
    if (!config.baseUrl || !config.model) {
        Message.error($t("main_ai_not_configured"));
        return;
    }

    testLabStream = "";
    testLabReasoning = "";
    testLabPlan = null;
    testLabResults = [];
    testLabLoading = true;

    testLabController = streamChat([
        {
            role: "system",
            content: `你是 JavaScript 正则表达式专家。请根据需求生成正则，并同时生成用于本地验证的正例和反例。
只输出一个 JSON 对象，不要输出 Markdown：
{
  "pattern": "不带 / 定界符的正则",
  "global": true,
  "ignoreCase": false,
  "multiline": false,
  "dotAll": false,
  "cases": [
    {"input": "测试文本", "shouldMatch": true, "description": "用例说明"}
  ]
}
至少提供 1 个正例和 1 个反例，优先覆盖边界条件。正则必须兼容 JavaScript RegExp。`,
        },
        {
            role: "user",
            content: `需求：${requirement}\n当前正则：${action.current.input || "未提供"}`,
        },
    ], config, {
        onToken: token => {
            testLabStream += token;
        },
        onReasoningToken: token => {
            testLabReasoning += token;
        },
        onDone: async (result: StreamResult) => {
            testLabStream = result.content || testLabStream;
            testLabReasoning = result.reasoning || testLabReasoning;
            try {
                const plan = parseRegexTestPlan(testLabStream);
                testLabPlan = plan;
                testLabResults = await evaluateRegexTestPlanSafe(plan);
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                Message.error(errorMessage.includes("timed out")
                    ? $t("main_regex_test_lab_timeout")
                    : $t("main_regex_test_lab_invalid", [errorMessage]));
            }
            testLabLoading = false;
            testLabController = null;
        },
        onError: error => {
            testLabLoading = false;
            testLabController = null;
            Message.error($t("main_ai_request_error", [error.message]));
        },
    });
};

const stopRegexTestLab = () => {
    testLabController?.abort();
    testLabController = null;
    testLabLoading = false;
};

const applyRegexTestPlan = () => {
    if (!testLabPlan) {
        return;
    }
    action.current.input = testLabPlan.pattern;
    action.current.is_global = testLabPlan.global;
    action.current.is_ignore_case = testLabPlan.ignoreCase;
    action.current.is_multiline = testLabPlan.multiline;
    action.current.is_dotall = testLabPlan.dotAll;
    action.save();
    Message.success($t("main_regex_test_lab_applied"));
};

const aiGenerateRegex = async () => {
    if (!aiPromptText.trim()) {
        Message.error($t("main_regex_ai_generate_empty"));
        return;
    }
    const config = getAiConfig();
    if (!config.baseUrl || !config.model) {
        Message.error($t("main_ai_not_configured"));
        return;
    }
    aiLoading = true;
    try {
        const result = await chat([
            {
                role: "system",
                content: "你是一个正则表达式专家。根据用户的自然语言描述，生成对应的 JavaScript 正则表达式。\n\n规则：\n1. 只输出正则表达式本体（不要包含 / 定界符和 flags）\n2. 不要输出任何解释或 Markdown 标记\n3. 正则必须兼容 JavaScript RegExp 语法",
            },
            { role: "user", content: aiPromptText.trim() },
        ], config);
        action.current.input = extractCode(result.content);
        showAiGenerate = false;
        aiPromptText = "";
    } catch (e: any) {
        Message.error($t("main_ai_request_error", [e?.message || String(e)]));
    } finally {
        aiLoading = false;
    }
};

const aiExplainRegex = async () => {
    if (!action.current.input.trim()) {
        Message.error($t("main_regex_ai_explain_empty"));
        return;
    }
    const config = getAiConfig();
    if (!config.baseUrl || !config.model) {
        Message.error($t("main_ai_not_configured"));
        return;
    }
    aiExplainLoading = true;
    try {
        const result = await chat([
            {
                role: "system",
                content: "你是一个正则表达式专家。用户会给你一段正则表达式，请用简洁的中文解释它的含义。\n\n规则：\n1. 逐段解释正则的各个部分\n2. 最后给出整体的自然语言描述\n3. 如果有常见的匹配/不匹配示例，简要列出",
            },
            { role: "user", content: action.current.input.trim() },
        ], config);
        aiExplainText = result.content;
        showAiExplain = true;
    } catch (e: any) {
        Message.error($t("main_ai_request_error", [e?.message || String(e)]));
    } finally {
        aiExplainLoading = false;
    }
};
watch(
    () => action.current,
    current => {
        output = "";
        try {
            if (!current.input || !current.content) {
                return output;
            }
            const replace =
                !current.is_delete && current.replace === "" ? false : current.is_delete ? "" : current.replace;

            const flags = (current.is_ignore_case ? "i" : "") + (current.is_global ? "g" : "") + (current.is_multiline ? "m" : "") + (current.is_dotall ? "s" : "");
            const reg = new RegExp(current.input, flags);
            if (replace !== false) {
                output = current.content.replace(reg, replace);
            } else {
                const arr = current.content.match(reg);
                let string = "";
                if (arr) {
                    string += `${$t("regex_output_count", [arr.length])}`;
                    for (let i = 0; i < arr.length; i++) {
                        string += `\n${arr[i]}`;
                    }
                } else {
                    string = $t("regex_output_empty");
                }
                output = string;
            }
            action.save();
        } catch (e) {
            output = $error(e);
        }
    },
    { immediate: true, deep: true },
);

onUnmounted(() => testLabController?.abort());
</script>

<style scoped>
.dtool-regex-lab {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.dtool-regex-lab-description {
    margin: 0;
    color: var(--dtool-info-color);
}

.dtool-regex-lab-toolbar,
.dtool-regex-lab-pattern,
.dtool-regex-lab-case-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}

.dtool-regex-lab-label,
.dtool-regex-lab-case-meta {
    color: var(--dtool-info-color);
    font-size: 12px;
}

.dtool-regex-lab-reasoning {
    padding: 8px 10px;
    border-left: 3px solid var(--dtool-primary);
    background: color-mix(in srgb, var(--dtool-primary) 6%, transparent);
}

.dtool-regex-lab-reasoning summary {
    cursor: pointer;
    color: var(--dtool-info-color);
    font-size: 12px;
    font-weight: 700;
}

.dtool-regex-lab-reasoning pre,
.dtool-regex-lab-stream {
    max-height: 220px;
    margin: 8px 0 0;
    overflow: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: inherit;
    line-height: 1.55;
}

.dtool-regex-lab-waiting {
    padding: 10px;
    color: var(--dtool-info-color);
}

.dtool-regex-lab-pattern {
    padding: 10px;
    border: 1px solid var(--dtool-border-color);
    border-radius: 8px;
}

.dtool-regex-lab-pattern div {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 4px;
}

.dtool-regex-lab-pattern code {
    overflow-wrap: anywhere;
    font-size: 13px;
}

.dtool-regex-lab-results-title {
    font-weight: 700;
}

.dtool-regex-lab-results {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 8px;
}

.dtool-regex-lab-case {
    padding: 10px;
    border: 1px solid var(--dtool-border-color);
    border-radius: 8px;
}

.dtool-regex-lab-case[data-passed="y"] {
    border-color: color-mix(in srgb, #67c23a 50%, var(--dtool-border-color));
}

.dtool-regex-lab-case[data-passed="n"] {
    border-color: color-mix(in srgb, #f56c6c 55%, var(--dtool-border-color));
}

.dtool-regex-lab-case[data-passed="y"] .dtool-regex-lab-case-header span {
    color: #67c23a;
}

.dtool-regex-lab-case[data-passed="n"] .dtool-regex-lab-case-header span {
    color: #f56c6c;
}

.dtool-regex-lab-case-input {
    display: block;
    margin: 8px 0;
    padding: 6px 8px;
    overflow-wrap: anywhere;
    border-radius: 5px;
    background: var(--dtool-background-color);
    white-space: pre-wrap;
}
</style>
