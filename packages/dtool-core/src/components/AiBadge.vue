<template>
    <span class="dtool-ai-badge" :data-size="size" :data-variant="resolvedVariant">
        {{ count === undefined ? $t("main_ai_badge") : `${$t("main_ai_badge")} ${count}` }}
    </span>
</template>

<script setup lang="ts">
const props = defineProps({
    count: {
        type: Number,
        default: undefined,
    },
    size: {
        type: String,
        default: "small",
    },
    variant: {
        type: String,
        default: "",
    },
})

const resolvedVariant = $computed(() => props.variant || (props.count === undefined ? "inline" : "chip"))
</script>

<style scoped>
.dtool-ai-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    white-space: nowrap;
    line-height: 1;
    font-weight: 600;
}

.dtool-ai-badge[data-variant="inline"] {
    height: 16px;
    padding: 0 5px;
    border-radius: 999px;
    border: 1px solid color-mix(in srgb, var(--dtool-accent) 28%, transparent);
    background: var(--dtool-accent-soft);
    color: var(--dtool-accent);
    font-size: 11px;
    letter-spacing: 0.02em;
    transform: translateY(-1px);
}

.dtool-ai-badge[data-variant="chip"] {
    min-width: 24px;
    height: 18px;
    padding: 0 6px;
    border-radius: 999px;
    border: 1px solid color-mix(in srgb, var(--dtool-accent) 28%, transparent);
    background: var(--dtool-accent-soft);
    color: var(--dtool-accent);
    font-size: 11px;
    font-weight: 600;
}

.dtool-ai-badge[data-variant="chip"][data-size="default"] {
    height: 20px;
    padding: 0 8px;
    font-size: 12px;
}

.dtool-ai-badge[data-variant="inline"][data-size="default"] {
    height: 17px;
    padding: 0 6px;
    font-size: 11px;
}
</style>
