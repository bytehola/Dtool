<template>
    <div class="dtool-shell">
        <Card class="dtool-shell-input-card">
            <div class="dtool-shell-input-grid">
                <Display>
                    <Textarea v-model="action.current.input" :height="96" :placeholder="$t('shell_request_placeholder')"/>
                    <template #extra>
                        <span class="dtool-shell-label">{{ $t("shell_request") }}</span>
                    </template>
                </Display>
                <Display>
                    <Textarea v-model="action.current.context" :height="96" :placeholder="$t('shell_context_placeholder')"/>
                    <template #extra>
                        <span class="dtool-shell-label">{{ $t("shell_context") }}</span>
                    </template>
                </Display>
            </div>

            <div class="dtool-shell-toolbar">
                <Align>
                    <span class="dtool-shell-label">{{ $t("shell_target") }}</span>
                    <Select
                        v-model="action.current.shell"
                        :options="shellOptions"
                        size="small"
                        width="150"
                    />
                    <span class="dtool-shell-label">{{ $t("main_ai_thinking") }}</span>
                    <AiThinkingSelect v-model="reasoningEffort"/>
                </Align>
                <Align>
                    <Button v-if="loading" size="small" :text="$t('shell_stop')" @click="stopGeneration"/>
                    <Button
                        v-else
                        type="primary"
                        size="small"
                        :text="$t('shell_generate')"
                        :disabled="action.current.input.trim() === ''"
                        @click="generateCommand"
                    />
                </Align>
            </div>

            <div class="dtool-shell-quick-actions">
                <Button
                    v-for="item in quickPrompts"
                    :key="item.label"
                    type="dotted"
                    size="small"
                    :text="item.label"
                    @click="action.current.input = item.prompt"
                />
            </div>
        </Card>

        <div class="dtool-shell-output">
            <div v-if="!streamContent && !streamReasoning && !command" class="dtool-shell-empty">
                <h2>{{ $t("shell_title") }}</h2>
                <p>{{ $t("shell_description") }}</p>
                <p class="dtool-shell-safety">{{ $t("shell_safety_note") }}</p>
            </div>

            <details v-if="streamReasoning" class="dtool-shell-reasoning" :open="loading">
                <summary>{{ $t("shell_thinking_process") }}</summary>
                <pre>{{ streamReasoning }}</pre>
            </details>

            <template v-if="loading || (!command && streamContent)">
                <pre class="dtool-shell-stream">{{ streamContent }}</pre>
            </template>

            <template v-if="command && !loading">
                <div class="dtool-shell-result-header">
                    <strong>{{ $t("shell_command") }}</strong>
                    <Button size="small" :text="$t('shell_copy_command')" @click="copyCommand"/>
                </div>
                <pre class="dtool-shell-command">{{ command }}</pre>
                <template v-if="explanation">
                    <div class="dtool-shell-result-header dtool-shell-explanation-header">
                        <strong>{{ $t("shell_explanation") }}</strong>
                    </div>
                    <pre class="dtool-shell-explanation">{{ explanation }}</pre>
                </template>
                <p class="dtool-shell-safety">{{ $t("shell_safety_note") }}</p>
            </template>
        </div>
    </div>
</template>

<script setup lang="ts">
import {computed, onUnmounted, ref} from "vue"
import AiThinkingSelect from "@/components/AiThinkingSelect.vue"
import Message from "@/helper/message"
import useSetting from "@/store/setting"
import {initialize, useAction} from "@/store/action"
import {streamChat} from "@/helper/llm"
import type {AiConfig, AiReasoningEffort, ChatMessage, StreamResult} from "@/helper/llm"
import {parseShellResponse} from "./util"

type ShellType = "bash" | "powershell" | "cmd"

const storeSetting = useSetting()
const action = useAction(await initialize({
    input: "",
    context: "",
    shell: "bash" as ShellType,
}, {paste: false}))

const shellOptions = [
    {value: "bash", label: "Bash / Zsh"},
    {value: "powershell", label: "PowerShell"},
    {value: "cmd", label: "CMD"},
]

const quickPrompts = computed(() => [
    {label: $t("shell_quick_list_logs"), prompt: $t("shell_quick_list_logs_prompt")},
    {label: $t("shell_quick_disk_usage"), prompt: $t("shell_quick_disk_usage_prompt")},
    {label: $t("shell_quick_process"), prompt: $t("shell_quick_process_prompt")},
    {label: $t("shell_quick_network"), prompt: $t("shell_quick_network_prompt")},
])

const reasoningEffort = ref<AiReasoningEffort>(storeSetting.items.ai_reasoning_effort)
const loading = ref(false)
const streamContent = ref("")
const streamReasoning = ref("")
const command = ref("")
const explanation = ref("")
let streamController: AbortController | null = null

const getAiConfig = (): AiConfig => ({
    provider: storeSetting.items.ai_provider,
    baseUrl: storeSetting.items.ai_base_url,
    apiKey: storeSetting.items.ai_api_key,
    model: storeSetting.items.ai_model,
    reasoningEffort: reasoningEffort.value,
})

const generateCommand = () => {
    const task = action.current.input.trim()
    if (task === "" || loading.value) {
        Message.error($t("shell_empty_input"))
        return
    }
    const config = getAiConfig()
    if (!config.baseUrl || !config.model) {
        Message.error($t("main_ai_not_configured"))
        return
    }

    streamContent.value = ""
    streamReasoning.value = ""
    command.value = ""
    explanation.value = ""
    loading.value = true

    const messages: ChatMessage[] = [
        {
            role: "system",
            content: `你是一名跨平台 Shell 命令专家。根据用户任务生成安全、可复现的命令。
只输出一个明确标注语言的 Markdown 命令代码块，然后输出简洁的参数说明、风险提示和执行前检查项。
不要自动执行命令。优先使用只读命令；遇到删除、覆盖、权限变更、远程传输等高风险操作时必须醒目标注。`,
        },
        {
            role: "user",
            content: `目标 Shell: ${action.current.shell}\n环境上下文: ${action.current.context || "未提供"}\n任务: ${task}`,
        },
    ]

    streamController = streamChat(messages, config, {
        onToken: token => {
            streamContent.value += token
        },
        onReasoningToken: token => {
            streamReasoning.value += token
        },
        onDone: (result: StreamResult) => {
            streamContent.value = result.content || streamContent.value
            streamReasoning.value = result.reasoning || streamReasoning.value
            const parsed = parseShellResponse(streamContent.value)
            command.value = parsed.command
            explanation.value = parsed.explanation
            loading.value = false
            streamController = null
            action.save()
        },
        onError: error => {
            loading.value = false
            streamController = null
            Message.error($t("main_ai_request_error", [error.message]))
        },
    })
}

const stopGeneration = () => {
    streamController?.abort()
    streamController = null
    loading.value = false
}

const copyCommand = () => {
    if (command.value) {
        $copy(command.value)
    }
}

onUnmounted(() => streamController?.abort())
</script>

<style scoped>
.dtool-shell {
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    min-height: 0;
}

.dtool-shell-input-card {
    flex: none;
}

.dtool-shell-input-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 8px;
}

.dtool-shell-label {
    color: var(--dtool-info-color);
    font-size: 12px;
}

.dtool-shell-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 8px;
    flex-wrap: wrap;
}

.dtool-shell-toolbar :deep(.dtool-align) {
    gap: 8px;
}

.dtool-shell-quick-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
    flex-wrap: wrap;
}

.dtool-shell-output {
    flex: 1;
    min-height: 0;
    padding: 12px 14px;
    overflow-y: auto;
    border: 1px solid var(--dtool-border-color);
    border-radius: 10px;
    background: var(--dtool-form-element-background-color);
}

.dtool-shell-empty {
    display: flex;
    height: 100%;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
}

.dtool-shell-empty h2,
.dtool-shell-empty p {
    margin: 0;
}

.dtool-shell-empty p {
    max-width: 680px;
    color: var(--dtool-info-color);
}

.dtool-shell-safety {
    margin-top: 12px;
    padding: 8px 10px;
    border-left: 3px solid #e6a23c;
    color: var(--dtool-info-color);
    background: color-mix(in srgb, #e6a23c 8%, transparent);
    font-size: 12px;
}

.dtool-shell-reasoning {
    margin-bottom: 12px;
    padding: 8px 10px;
    border-left: 3px solid var(--dtool-primary);
    background: color-mix(in srgb, var(--dtool-primary) 6%, transparent);
}

.dtool-shell-reasoning summary {
    cursor: pointer;
    color: var(--dtool-info-color);
    font-size: 12px;
    font-weight: 700;
}

.dtool-shell-reasoning pre,
.dtool-shell-stream,
.dtool-shell-explanation {
    margin: 8px 0 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: inherit;
    line-height: 1.6;
}

.dtool-shell-result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}

.dtool-shell-command {
    margin: 0;
    padding: 12px;
    overflow-x: auto;
    border-radius: 8px;
    background: #1f2328;
    color: #f0f6fc;
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.dtool-shell-explanation-header {
    margin-top: 16px;
}

@media (max-width: 760px) {
    .dtool-shell-input-grid {
        grid-template-columns: 1fr;
    }
}
</style>
