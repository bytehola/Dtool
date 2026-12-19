<template>
    <div class="dtool-sql-generator">
        <Card class="dtool-sql-generator-input-card">
            <div class="dtool-sql-generator-input-grid">
                <Display>
                    <Textarea
                        v-model="action.current.input"
                        :height="112"
                        :placeholder="$t('sqlGenerate_request_placeholder')"
                    />
                    <template #extra>
                        <span class="dtool-sql-generator-label">{{ $t("sqlGenerate_request") }}</span>
                    </template>
                </Display>
                <Display>
                    <Textarea
                        v-model="action.current.context"
                        :height="112"
                        :placeholder="$t('sqlGenerate_context_placeholder')"
                    />
                    <template #extra>
                        <span class="dtool-sql-generator-label">{{ $t("sqlGenerate_context") }}</span>
                    </template>
                </Display>
            </div>

            <div class="dtool-sql-generator-toolbar">
                <Align>
                    <span class="dtool-sql-generator-label">{{ $t("sqlGenerate_dialect") }}</span>
                    <Select v-model="action.current.dialect" :options="dialectOptions" size="small" width="160"/>
                    <span class="dtool-sql-generator-label">{{ $t("main_ai_thinking") }}</span>
                    <AiThinkingSelect v-model="reasoningEffort"/>
                </Align>
                <Align>
                    <Button v-if="loading" size="small" :text="$t('sqlGenerate_stop')" @click="stopGeneration"/>
                    <Button
                        v-else
                        type="primary"
                        size="small"
                        :text="$t('sqlGenerate_generate')"
                        :disabled="action.current.input.trim() === ''"
                        @click="generateSql"
                    />
                </Align>
            </div>

            <div class="dtool-sql-generator-quick-actions">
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

        <div class="dtool-sql-generator-output">
            <div v-if="!streamContent && !streamReasoning && !sql" class="dtool-sql-generator-empty">
                <h2>{{ $t("sqlGenerate_title") }}</h2>
                <p>{{ $t("sqlGenerate_description") }}</p>
                <p class="dtool-sql-generator-safety">{{ $t("sqlGenerate_safety_note") }}</p>
            </div>

            <details v-if="streamReasoning" class="dtool-sql-generator-reasoning" :open="loading">
                <summary>{{ $t("sqlGenerate_thinking_process") }}</summary>
                <pre>{{ streamReasoning }}</pre>
            </details>

            <pre v-if="loading || (!sql && streamContent)" class="dtool-sql-generator-stream">{{ streamContent }}</pre>

            <template v-if="sql && !loading">
                <div class="dtool-sql-generator-result-header">
                    <strong>{{ $t("sqlGenerate_sql") }}</strong>
                    <Button size="small" :text="$t('sqlGenerate_copy_sql')" @click="copySql"/>
                </div>
                <pre class="dtool-sql-generator-sql">{{ sql }}</pre>
                <template v-if="explanation">
                    <div class="dtool-sql-generator-result-header dtool-sql-generator-explanation-header">
                        <strong>{{ $t("sqlGenerate_explanation") }}</strong>
                    </div>
                    <pre class="dtool-sql-generator-explanation">{{ explanation }}</pre>
                </template>
                <p class="dtool-sql-generator-safety">{{ $t("sqlGenerate_safety_note") }}</p>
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
import {parseSqlGenerationResponse} from "./util"

type SqlDialect = "mysql" | "postgresql" | "sqlite" | "sqlserver" | "oracle" | "generic"

const storeSetting = useSetting()
const action = useAction(await initialize({
    input: "",
    context: "",
    dialect: "mysql" as SqlDialect,
}, {paste: false}))

const dialectOptions: Array<{value: SqlDialect, label: string}> = [
    {value: "mysql", label: "MySQL"},
    {value: "postgresql", label: "PostgreSQL"},
    {value: "sqlite", label: "SQLite"},
    {value: "sqlserver", label: "SQL Server"},
    {value: "oracle", label: "Oracle"},
    {value: "generic", label: "SQL"},
]

const dialectNames: Record<SqlDialect, string> = {
    mysql: "MySQL",
    postgresql: "PostgreSQL",
    sqlite: "SQLite",
    sqlserver: "SQL Server",
    oracle: "Oracle",
    generic: "Standard SQL",
}

const reasoningEffort = ref<AiReasoningEffort>(storeSetting.items.ai_reasoning_effort)
const quickPrompts = computed(() => [
    {label: $t("sqlGenerate_quick_query"), prompt: $t("sqlGenerate_quick_query_prompt")},
    {label: $t("sqlGenerate_quick_join"), prompt: $t("sqlGenerate_quick_join_prompt")},
    {label: $t("sqlGenerate_quick_aggregate"), prompt: $t("sqlGenerate_quick_aggregate_prompt")},
    {label: $t("sqlGenerate_quick_insert"), prompt: $t("sqlGenerate_quick_insert_prompt")},
])

const streamContent = ref("")
const streamReasoning = ref("")
const sql = ref("")
const explanation = ref("")
const loading = ref(false)
let streamController: AbortController | null = null

const getAiConfig = (): AiConfig => ({
    provider: storeSetting.items.ai_provider,
    baseUrl: storeSetting.items.ai_base_url,
    apiKey: storeSetting.items.ai_api_key,
    model: storeSetting.items.ai_model,
    reasoningEffort: reasoningEffort.value,
})

const generateSql = () => {
    const request = action.current.input.trim()
    if (request === "" || loading.value) {
        Message.error($t("sqlGenerate_empty_input"))
        return
    }
    const config = getAiConfig()
    if (!config.baseUrl || !config.model) {
        Message.error($t("main_ai_not_configured"))
        return
    }

    streamContent.value = ""
    streamReasoning.value = ""
    sql.value = ""
    explanation.value = ""
    loading.value = true

    const messages: ChatMessage[] = [
        {
            role: "system",
            content: `你是一名资深数据库工程师。请根据用户需求和可选的表结构上下文生成可执行的 SQL。
规则：
1. 严格使用指定 SQL 方言的语法。
2. 只使用上下文中提供的表名和字段名；确需假设时，必须在说明中明确列出。
3. 先输出一个或多个 \`\`\`sql 代码块，再输出简洁的说明、假设和风险提示。
4. 面向应用查询时优先使用参数占位符，不要把不可信用户输入直接拼进 SQL。
5. 涉及删除、覆盖、权限变更或批量修改时必须醒目标注风险。
6. 不要声称已经连接或执行过数据库。`,
        },
        {
            role: "user",
            content: `SQL 方言：${dialectNames[action.current.dialect]}\n表结构/上下文：${action.current.context.trim() || "未提供"}\n需求：${request}`,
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
            const parsed = parseSqlGenerationResponse(streamContent.value)
            sql.value = parsed.sql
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

const copySql = () => {
    if (sql.value) {
        $copy(sql.value)
    }
}

onUnmounted(() => streamController?.abort())
</script>

<style scoped>
.dtool-sql-generator {
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    min-height: 0;
}

.dtool-sql-generator-input-card {
    flex: none;
}

.dtool-sql-generator-input-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 8px;
}

.dtool-sql-generator-label {
    color: var(--dtool-info-color);
    font-size: 12px;
}

.dtool-sql-generator-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 8px;
    flex-wrap: wrap;
}

.dtool-sql-generator-toolbar :deep(.dtool-align) {
    gap: 8px;
}

.dtool-sql-generator-quick-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
    flex-wrap: wrap;
}

.dtool-sql-generator-output {
    flex: 1;
    min-height: 0;
    padding: 12px 14px;
    overflow-y: auto;
    border: 1px solid var(--dtool-border-color);
    border-radius: 10px;
    background: var(--dtool-form-element-background-color);
}

.dtool-sql-generator-empty {
    display: flex;
    height: 100%;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
}

.dtool-sql-generator-empty h2,
.dtool-sql-generator-empty p {
    margin: 0;
}

.dtool-sql-generator-empty p {
    max-width: 680px;
    color: var(--dtool-info-color);
}

.dtool-sql-generator-safety {
    margin-top: 12px;
    padding: 8px 10px;
    border-left: 3px solid #e6a23c;
    color: var(--dtool-info-color);
    background: color-mix(in srgb, #e6a23c 8%, transparent);
    font-size: 12px;
}

.dtool-sql-generator-reasoning {
    margin-bottom: 12px;
    padding: 8px 10px;
    border-left: 3px solid var(--dtool-primary);
    background: color-mix(in srgb, var(--dtool-primary) 6%, transparent);
}

.dtool-sql-generator-reasoning summary {
    cursor: pointer;
    color: var(--dtool-info-color);
    font-size: 12px;
    font-weight: 700;
}

.dtool-sql-generator-reasoning pre,
.dtool-sql-generator-stream,
.dtool-sql-generator-explanation {
    margin: 8px 0 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: inherit;
    line-height: 1.6;
}

.dtool-sql-generator-result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}

.dtool-sql-generator-sql {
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

.dtool-sql-generator-explanation-header {
    margin-top: 16px;
}

@media (max-width: 760px) {
    .dtool-sql-generator-input-grid {
        grid-template-columns: 1fr;
    }
}
</style>
