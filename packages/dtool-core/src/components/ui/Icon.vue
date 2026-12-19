<template>
    <Tooltip :content="tooltip">
        <button
            v-if="isInteractive"
            type="button"
            class="dtool-icon-control"
            :class="classes"
            :style="iconStyle"
            :aria-label="ariaLabel"
            v-bind="$attrs"
            @click="click"
        >
            <IconComponent v-if="IconComponent !== null" aria-hidden="true" :style="style"/>
        </button>
        <i
            v-else
            :class="classes"
            :style="iconStyle"
            aria-hidden="true"
            v-bind="$attrs"
        >
            <IconComponent v-if="IconComponent !== null" :style="style"/>
        </i>
    </Tooltip>
</template>
<script lang="ts">
export default {
    inheritAttrs: false,
};
</script>
<script setup lang="ts">
import {load, IconType} from "@/helper/icon"
import {computed, PropType, StyleValue, useAttrs, watch} from "vue";
import {isNumber} from "lodash";
import Tooltip from "./Tooltip.vue";

const props = defineProps({
    interactive: {
        type: Boolean,
        default: false
    },
    name: {
        type: String as PropType<IconType>,
        default: ""
    },
    color: {
        type: String,
        default: ""
    },
    reverse: {
        type: Boolean,
        default: false
    },
    hover: {
        type: Boolean,
        default: false
    },
    highlight: {
        type: Boolean,
        default: false
    },
    size: {
        type: [String, Number],
        default: 0
    },
    tooltip: {
        type: String,
        default: ""
    },
    rotate: {
        type: Number,
        default: 0
    },
})

const emit = defineEmits<{ (e: 'click'): void }>()
const attrs = useAttrs()

let IconComponent: any = $ref(null)

watch(() => props.name, async (name) => {
    IconComponent = await load(name)
}, {immediate: true})

const isInteractive = computed(() => {
    return props.interactive || typeof attrs.onClick === "function"
})

const ariaLabel = computed(() => {
    if (props.tooltip !== "") {
        return props.tooltip
    }
    return typeof attrs["aria-label"] === "string" ? attrs["aria-label"] : props.name
})

const iconStyle = computed(() => {
    return props.size
        ? {"--font-size": isNumber(props.size) ? `${props.size}px` : `${props.size}`}
        : {}
})

const style = computed(() => {
    const css: StyleValue = {}
    if (props.color) {
        css.color = props.color
    }
    if (props.rotate) {
        css.transform = `rotate(${props.rotate}deg)`
    }
    return css;
})

const classes = computed(() => {
    const lists: string[] = ["dtool-icon"];
    if (props.reverse) {
        lists.push('dtool-icon-reverse')
    }
    if (props.hover) {
        lists.push('dtool-icon-hover')
    }
    if (props.highlight) {
        lists.push('dtool-icon-highlight')
    }
    return lists
})

const click = () => {
    emit('click')
}

</script>
<style>
.dtool-icon {
    --font-size: 1rem;
    fill: currentColor;
    width: var(--font-size);
    height: var(--font-size);
    display: inline-flex;
    overflow: visible;
    box-sizing: border-box;
    transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
    transition-duration: var(--dtool-duration-fast);
    transition-timing-function: var(--dtool-ease-standard);
}

.dtool-icon-control {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--dtool-icon-hit-size);
    height: var(--dtool-icon-hit-size);
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--dtool-radius-sm);
    background: transparent;
    color: var(--dtool-text-secondary);
    flex: none;
}

.dtool-icon-control:hover {
    border-color: var(--dtool-border-subtle);
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-icon-control:active {
    background: var(--dtool-surface-active);
}

@media (max-width: 768px) {
    .dtool-icon-control {
        width: var(--dtool-touch-target);
        height: var(--dtool-touch-target);
    }
}

.dtool-icon-reverse {
    color: var(--background-color)
}

.dtool-icon-hover {
    cursor: pointer !important;
}

.dtool-icon-hover:hover,.dtool-icon-highlight {
    color: var(--primary)
}
</style>
