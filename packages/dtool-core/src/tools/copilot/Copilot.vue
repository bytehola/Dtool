<template>
    <div class="dtool-copilot">
        <Card class="dtool-copilot-toolbar">
            <div class="dtool-copilot-toolbar-row">
                <div class="dtool-copilot-model">
                    <AiBadge/>
                    <strong>{{ modelLabel }}</strong>
                </div>
                <Align>
                    <span class="dtool-copilot-thinking-label">{{ $t("main_ai_thinking") }}</span>
                    <AiThinkingSelect v-model="reasoningEffort"/>
                    <Button
                        size="small"
                        :text="$t('copilot_clear')"
                        :disabled="messages.length === 0"
                        @click="clearConversation"
                    />
                </Align>
            </div>
        </Card>

        <div ref="messageContainer" class="dtool-copilot-messages">
            <div v-if="messages.length === 0" class="dtool-copilot-empty">
                <h2>{{ $t("copilot_welcome_title") }}</h2>
                <p>{{ $t("copilot_welcome_description") }}</p>
                <div class="dtool-copilot-quick-actions">
                    <Button
                        v-for="item in quickPrompts"
                        :key="item.label"
                        type="dotted"
                        size="small"
                        :text="item.label"
                        @click="useQuickPrompt(item.prompt)"
                    />
                </div>
            </div>

            <article
                v-for="message in messages"
                :key="message.id"
                class="dtool-copilot-message"
                :data-role="message.role"
            >
                <div class="dtool-copilot-message-role">
                    {{ message.role === "user" ? $t("copilot_user") : $t("copilot_assistant") }}
                </div>
                <details
                    v-if="message.reasoning"
                    class="dtool-copilot-reasoning"
                    :open="message.status === 'streaming'"
                >
                    <summary>{{ $t("copilot_thinking_process") }}</summary>
                    <pre>{{ message.reasoning }}</pre>
                </details>
                <pre v-if="message.content" class="dtool-copilot-content">{{ message.content }}</pre>
                <div v-else-if="message.status === 'streaming'" class="dtool-copilot-waiting">
                    <span></span><span></span><span></span>
                </div>
            </article>
        </div>

        <div class="dtool-copilot-composer">
            <textarea
                v-model="prompt"
                class="dtool-copilot-input"
                :placeholder="$t('copilot_placeholder')"
                :disabled="loading"
                @keydown="handleComposerKeydown"
            ></textarea>
            <div class="dtool-copilot-composer-footer">
                <span>{{ $t("copilot_send_hint") }}</span>
                <Align>
                    <Button v-if="loading" size="small" :text="$t('copilot_stop')" @click="stopGeneration"/>
                    <Button
                        v-else
                        type="primary"
                        size="small"
                        :text="$t('copilot_send')"
                        :disabled="prompt.trim() === ''"
                        @click="sendMessage()"
                    />
                </Align>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import {computed, nextTick, onUnmounted, ref} from "vue"
import AiBadge from "@/components/AiBadge.vue"
import AiThinkingSelect from "@/components/AiThinkingSelect.vue"
import Message from "@/helper/message"
import event from "@/event"
import useSetting from "@/store/setting"
import {streamChat} from "@/helper/llm"
import type {AiConfig, AiReasoningEffort, ChatMessage, StreamResult} from "@/helper/llm"
import {uuid} from "@/helper/util"

type CopilotMessage = {
    id: string
    role: "user" | "assistant"
    content: string
    reasoning: string
    status: "done" | "streaming" | "error"
}

const SYSTEM_PROMPT = `你是 Dtool Copilot，一名严谨的软件开发助手。
优先给出可执行的结论、代码和验证步骤；信息不足时明确指出假设。
回答使用用户当前语言，代码必须放在 Markdown 代码块中。
不要声称已经执行命令或访问了本地文件。`

const storeSetting = useSetting()
const messages = ref<CopilotMessage[]>([])
const prompt = ref("")
const loading = ref(false)
const reasoningEffort = ref<AiReasoningEffort>(storeSetting.items.ai_reasoning_effort)
const messageContainer = ref<HTMLElement | null>(null)
let streamController: AbortController | null = null
let scrollFrame = 0

const modelLabel = computed(() => {
    const model = storeSetting.items.ai_model || $t("copilot_model_unconfigured")
    return `${storeSetting.items.ai_provider} · ${model}`
})

const quickPrompts = computed(() => [
    {label: $t("copilot_quick_explain_code"), prompt: $t("copilot_quick_explain_code_prompt")},
    {label: $t("copilot_quick_analyze_error"), prompt: $t("copilot_quick_analyze_error_prompt")},
    {label: $t("copilot_quick_optimize_sql"), prompt: $t("copilot_quick_optimize_sql_prompt")},
    {label: $t("copilot_quick_generate_tests"), prompt: $t("copilot_quick_generate_tests_prompt")},
])

const getAiConfig = (): AiConfig => ({
    provider: storeSetting.items.ai_provider,
    baseUrl: storeSetting.items.ai_base_url,
    apiKey: storeSetting.items.ai_api_key,
    model: storeSetting.items.ai_model,
    reasoningEffort: reasoningEffort.value,
})

const scrollToBottom = () => {
    if (scrollFrame !== 0) {
        return
    }
    scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0
        if (messageContainer.value) {
            messageContainer.value.scrollTop = messageContainer.value.scrollHeight
        }
    })
}

const useQuickPrompt = (value: string) => {
    prompt.value = value
}

const sendMessage = (content = prompt.value) => {
    const input = content.trim()
    if (input === "" || loading.value) {
        return
    }

    const config = getAiConfig()
    if (!config.baseUrl || !config.model) {
        Message.error($t("main_ai_not_configured"))
        event.dispatch("open_setting")
        return
    }

    const history: ChatMessage[] = [
        {role: "system", content: SYSTEM_PROMPT},
        ...messages.value
            .filter(message => message.status !== "error" && message.content.trim() !== "")
            .map(message => ({role: message.role, content: message.content} as ChatMessage)),
        {role: "user", content: input},
    ]

    messages.value.push({
        id: uuid(),
        role: "user",
        content: input,
        reasoning: "",
        status: "done",
    })
    const assistantIndex = messages.value.push({
        id: uuid(),
        role: "assistant",
        content: "",
        reasoning: "",
        status: "streaming",
    }) - 1
    prompt.value = ""
    loading.value = true
    scrollToBottom()

    streamController = streamChat(history, config, {
        onToken: token => {
            messages.value[assistantIndex].content += token
            scrollToBottom()
        },
        onReasoningToken: token => {
            messages.value[assistantIndex].reasoning += token
            scrollToBottom()
        },
        onDone: (result: StreamResult) => {
            const message = messages.value[assistantIndex]
            message.content = result.content || message.content || $t("copilot_empty_answer")
            message.reasoning = result.reasoning || message.reasoning
            message.status = "done"
            loading.value = false
            streamController = null
            scrollToBottom()
        },
        onError: error => {
            const message = messages.value[assistantIndex]
            message.status = "error"
            message.content = $t("main_ai_request_error", [error.message])
            loading.value = false
            streamController = null
            Message.error(message.content)
        },
    })
}

const stopGeneration = () => {
    streamController?.abort()
    streamController = null
    loading.value = false
    const streamingMessage = [...messages.value].reverse().find(message => message.status === "streaming")
    if (streamingMessage) {
        streamingMessage.status = "done"
        streamingMessage.content = streamingMessage.content || $t("copilot_stopped")
    }
}

const clearConversation = () => {
    stopGeneration()
    messages.value = []
}

const handleComposerKeydown = (keyboardEvent: KeyboardEvent) => {
    if (keyboardEvent.key === "Enter" && (keyboardEvent.metaKey || keyboardEvent.ctrlKey)) {
        keyboardEvent.preventDefault()
        sendMessage()
    }
}

onUnmounted(() => {
    streamController?.abort()
    if (scrollFrame !== 0) {
        cancelAnimationFrame(scrollFrame)
    }
})

nextTick(scrollToBottom)
</script>

<style scoped>
.dtool-copilot {
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    min-height: 0;
}

.dtool-copilot-toolbar {
    flex: none;
}

.dtool-copilot-toolbar-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
}

.dtool-copilot-model,
.dtool-copilot-toolbar-row :deep(.dtool-align) {
    display: flex;
    align-items: center;
    gap: 8px;
}

.dtool-copilot-thinking-label {
    color: var(--dtool-info-color);
    font-size: 12px;
}

.dtool-copilot-messages {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 12px;
    min-height: 0;
    padding: 4px 2px;
    overflow-y: auto;
}

.dtool-copilot-empty {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    text-align: center;
}

.dtool-copilot-empty h2,
.dtool-copilot-empty p {
    margin: 0;
}

.dtool-copilot-empty p {
    max-width: 620px;
    color: var(--dtool-info-color);
}

.dtool-copilot-quick-actions {
    display: flex;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
}

.dtool-copilot-message {
    box-sizing: border-box;
    width: min(86%, 900px);
    padding: 12px 14px;
    border: 1px solid var(--dtool-border-color);
    border-radius: 10px;
    background: var(--dtool-form-element-background-color);
}

.dtool-copilot-message[data-role="user"] {
    align-self: flex-end;
    border-color: color-mix(in srgb, var(--dtool-primary) 35%, var(--dtool-border-color));
}

.dtool-copilot-message[data-role="assistant"] {
    align-self: flex-start;
}

.dtool-copilot-message-role {
    margin-bottom: 8px;
    color: var(--dtool-info-color);
    font-size: 12px;
    font-weight: 700;
}

.dtool-copilot-content,
.dtool-copilot-reasoning pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: inherit;
    line-height: 1.65;
}

.dtool-copilot-reasoning {
    margin-bottom: 10px;
    padding: 8px 10px;
    border-left: 3px solid color-mix(in srgb, var(--dtool-primary) 55%, transparent);
    background: color-mix(in srgb, var(--dtool-primary) 6%, transparent);
}

.dtool-copilot-reasoning summary {
    cursor: pointer;
    color: var(--dtool-info-color);
    font-size: 12px;
    font-weight: 700;
}

.dtool-copilot-reasoning pre {
    margin-top: 8px;
    color: var(--dtool-info-color);
    font-size: 12px;
}

.dtool-copilot-composer {
    flex: none;
    padding: 10px;
    border: 1px solid var(--dtool-border-color);
    border-radius: 10px;
    background: var(--dtool-form-element-background-color);
}

.dtool-copilot-input {
    box-sizing: border-box;
    width: 100%;
    min-height: 76px;
    max-height: 220px;
    margin: 0;
    padding: 4px;
    border: 0;
    resize: vertical;
    background: transparent;
    box-shadow: none;
}

.dtool-copilot-input:focus {
    box-shadow: none;
}

.dtool-copilot-composer-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    color: var(--dtool-info-color);
    font-size: 12px;
}

.dtool-copilot-waiting {
    display: flex;
    gap: 5px;
    padding: 6px 0;
}

.dtool-copilot-waiting span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--dtool-primary);
    animation: dtool-copilot-pulse 1.2s infinite ease-in-out;
}

.dtool-copilot-waiting span:nth-child(2) {
    animation-delay: 0.15s;
}

.dtool-copilot-waiting span:nth-child(3) {
    animation-delay: 0.3s;
}

@keyframes dtool-copilot-pulse {
    0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
    40% { opacity: 1; transform: translateY(-3px); }
}
</style>
