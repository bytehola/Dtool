<template>
    <Select
        :model-value="modelValue"
        :options="options"
        :size="size"
        :width="width"
        @update:model-value="update"
    />
</template>

<script setup lang="ts">
import type {PropType} from "vue"
import type {AiReasoningEffort} from "@/helper/llm"
import type {ComponentSizeType} from "@/types"
import Select from "@/components/ui/Select.vue"

defineProps({
    modelValue: {
        type: String as PropType<AiReasoningEffort>,
        default: "auto",
    },
    size: {
        type: String as PropType<ComponentSizeType>,
        default: "small",
    },
    width: {
        type: [String, Number],
        default: 120,
    },
})

const emit = defineEmits<{ (event: "update:modelValue", value: AiReasoningEffort): void }>()

const options = $computed(() => [
    {value: "auto" as const, label: $t("main_ai_thinking_auto")},
    {value: "none" as const, label: $t("main_ai_thinking_none")},
    {value: "low" as const, label: $t("main_ai_thinking_low")},
    {value: "medium" as const, label: $t("main_ai_thinking_medium")},
    {value: "high" as const, label: $t("main_ai_thinking_high")},
])

const update = (value: string | number) => {
    const effort = `${value}` as AiReasoningEffort
    if (options.some(item => item.value === effort)) {
        emit("update:modelValue", effort)
    }
}
</script>
