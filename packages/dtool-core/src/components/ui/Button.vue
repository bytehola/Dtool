<template>
    <Tooltip :content="props.tooltip">
        <div
            class="dtool-button"
            :data-size="props.size"
            :data-type="props.type"
            :style="props.long ? {width:'100%'} : {}"
        >
            <button
                type="button"
                :disabled="props.disabled || props.loading"
                :aria-busy="props.loading ? `true` : `false`"
                @click="click"
            >
                <span v-if="props.loading" class="dtool-button-spinner" aria-hidden="true"></span>
                <slot>{{ text }}</slot>
            </button>
        </div>
    </Tooltip>
</template>

<script setup lang="ts">
import {PropType} from "vue"
import {ButtonType, ComponentSizeType} from "@/types"

const props = defineProps({
    type: {
        type: String as PropType<ButtonType>,
        default: "general"
    },
    size: {
        type: String as PropType<ComponentSizeType>,
        default: "default"
    },
    text: {
        type: String,
        default: ""
    },
    long: {
        type: Boolean,
        default: false
    },
    disabled: {
        type: Boolean,
        default: false
    },
    loading: {
        type: Boolean,
        default: false
    },
    tooltip: {
        type: String,
        default: ""
    },
})

const emit = defineEmits<{ (e: 'click'): void }>()

const click = () => emit('click')

</script>
<style>
.dtool-button {
    display: inline-flex;
    --height: var(--dtool-control-height);
    width: auto;
    height: var(--height);
}

.dtool-button button {
    height: 100%;
    width: 100%;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: var(--dtool-space-2);
    padding: 0 var(--dtool-space-3);
    border: 1px solid var(--dtool-border-subtle);
    border-radius: var(--dtool-radius-control);
    font-size: var(--dtool-form-font-size);
    font-weight: 500;
    line-height: 1;
    transition: background-color var(--dtool-duration-fast) var(--dtool-ease-standard),
        border-color var(--dtool-duration-fast) var(--dtool-ease-standard),
        color var(--dtool-duration-fast) var(--dtool-ease-standard),
        opacity var(--dtool-duration-fast) var(--dtool-ease-standard);
}

.dtool-button[data-type="general"] button,
.dtool-button[data-type="dotted"] button {
    background: var(--dtool-surface);
    color: var(--dtool-text-primary);
}

.dtool-button[data-type="general"] button:hover,
.dtool-button[data-type="dotted"] button:hover {
    border-color: var(--dtool-border-strong);
    background: var(--dtool-surface-hover);
}

.dtool-button[data-type="dotted"] button {
    border-style: solid;
}

.dtool-button[data-type="primary"] button {
    border-color: var(--dtool-accent);
    background: var(--dtool-accent);
    color: var(--dtool-on-accent);
}

.dtool-button[data-type="primary"] button:hover {
    border-color: var(--dtool-accent-hover);
    background: var(--dtool-accent-hover);
}

.dtool-button[data-type="danger"] button {
    border-color: var(--dtool-danger);
    background: var(--dtool-danger);
    color: var(--dtool-on-accent);
}

.dtool-button[data-type="danger"] button:hover {
    filter: brightness(1.08);
}

.dtool-button button:active {
    background: var(--dtool-surface-active);
}

.dtool-button[data-type="primary"] button:active,
.dtool-button[data-type="danger"] button:active {
    filter: brightness(0.96);
}

.dtool-button button:disabled {
    cursor: default;
    opacity: 0.52;
}

.dtool-button-spinner {
    width: 0.85rem;
    height: 0.85rem;
    flex: none;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: dtool-button-spin 0.8s linear infinite;
}

@keyframes dtool-button-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
