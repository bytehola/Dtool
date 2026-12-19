<template>
    <div class="dtool-input" :style="style" :data-size="size" :data-disabled="disabled ? 'y' : 'n'">
        <input
            ref="container"
            v-model="content"
            :placeholder="placeholder"
            :style="inputStyle"
            :disabled="disabled"
            :readonly="readonly"
            :type="type"
            v-bind="$attrs"
            @focus="emit('focus', $event)"
            @blur="emit('blur', $event)"
        />
        <div class="dtool-input-left" ref="inputLeft">
            <template v-if="$slots.prefix || label !== '' || $slots.prepend">
                <div
                    class="dtool-input-prepend"
                    v-if="$slots.prepend || label !== ''"
                    :class="label !== '' ? `dtool-input-label` : ``"
                >
                    <slot name="prepend">{{ label }}</slot>
                </div>
                <div class="dtool-input-prefix" v-if="$slots.prefix">
                    <slot name="prefix"></slot>
                </div>
            </template>
        </div>
        <div class="dtool-input-right" ref="inputRight">
            <template v-if="$slots.suffix || $slots.append">
                <div class="dtool-input-suffix" v-if="$slots.suffix">
                    <slot name="suffix"></slot>
                </div>
                <div class="dtool-input-append" v-if="$slots.append">
                    <slot name="append"></slot>
                </div>
            </template>
        </div>
    </div>
</template>
<script lang="ts">
export default {
    inheritAttrs: false,
};
</script>
<script setup lang="ts">
import { onMounted, onUnmounted, onUpdated, PropType, StyleValue } from "vue";
import { sizeConvert } from "../util";
import { ComponentSizeType } from "@/types";
import event from "@/event";
const props = defineProps({
    modelValue: {
        type: String,
        default: "",
    },
    placeholder: {
        type: String,
        default: "",
    },
    width: {
        type: [Number, String],
        default: "",
    },
    size: {
        type: String as PropType<ComponentSizeType>,
        default: "default",
    },
    label: {
        type: String,
        default: "",
    },
    type: {
        type: String as PropType<"text" | "number" | "password">,
        default: "text",
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    readonly: {
        type: Boolean,
        default: false,
    },
    center: {
        type: Boolean,
        default: false,
    },
    disableClear: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits<{
    (e: "update:modelValue", value: string): void;
    (e: "load", value: HTMLInputElement): void;
    (e: "change", value: string): void;
    (e: "focus", event: FocusEvent): void;
    (e: "blur", event: FocusEvent): void;
}>();

const container = $ref<HTMLInputElement | null>(null);
const inputLeft = $ref<HTMLElement | null>(null);
const inputRight = $ref<HTMLElement | null>(null);

let content = $computed({
    get: () => props.modelValue,
    set: value => {
        emit("update:modelValue", value);
        emit("change", value);
    },
});

let inputLeftWidth = $ref(0);
let inputRightWidth = $ref(0);

const style = $computed(() => {
    const css: StyleValue = {};
    if (props.width !== "") {
        css.width = sizeConvert(props.width);
    }
    if (inputLeftWidth) {
        css["--dtool-input-left-padding"] = `${inputLeftWidth}px`;
    }
    if (inputRightWidth) {
        css["--dtool-input-right-padding"] = `${inputRightWidth}px`;
    }
    return css;
});

const inputStyle = $computed(() => {
    const css: StyleValue = {};
    if (props.center) {
        css["text-align"] = "center";
    }
    return css;
});

onMounted(() => {
    updatePadding();
    event.addListener("component_resize", updatePadding);
    !props.disableClear && event.addListener("content_clear", () => (content = ""));
    if (container) {
        emit("load", container as HTMLInputElement);
    }
});
onUpdated(() => {
    updatePadding();
});
onUnmounted(() => {
    event.removeListener("component_resize", updatePadding);
});
const updatePadding = () => {
    if (!inputLeft || !inputRight) {
        return;
    }
    inputLeftWidth = inputLeft.offsetWidth;
    inputRightWidth = inputRight.offsetWidth;
};
</script>
<style>
.dtool-input {
    --height: var(--dtool-form-item-height);
    --dtool-input-left-padding: 0px;
    --dtool-input-right-padding: 0px;
    --dtool-input-prepend-padding: 0.4rem;
    --dtool-input-append-padding: 0.4rem;
    --form-element-spacing-vertical: 0.0625rem;
    --form-element-spacing-horizontal: 0.4rem;
    position: relative;
    display: inline-flex;
    box-sizing: border-box;
    width: 100%;
    font-size: var(--dtool-form-font-size);
}

.dtool-input :is(.dtool-input-append, .dtool-input-prepend):has(.dtool-select, .dtool-button) {
    --dtool-input-prepend-padding: 0;
    --dtool-input-append-padding: 0;
}

.dtool-input[data-size="small"] {
    --form-element-spacing-vertical: 0rem;
}

.dtool-input[data-size="large"] {
    --form-element-spacing-vertical: 0.25rem;
}

.dtool-input > input {
    font-size: var(--dtool-form-font-size);
    box-sizing: border-box;
    padding-left: calc(var(--dtool-input-left-padding) + var(--form-element-spacing-horizontal)) !important;
    padding-right: calc(var(--dtool-input-right-padding) + var(--form-element-spacing-horizontal)) !important;
    height: calc(var(--height)) !important;
    border-radius: var(--dtool-radius-control) !important;
    transition: border-color var(--dtool-duration-fast) var(--dtool-ease-standard),
        background-color var(--dtool-duration-fast) var(--dtool-ease-standard);
}

.dtool-input > input:hover {
    border-color: var(--dtool-border-strong);
}

.dtool-input-append,
.dtool-input-suffix,
.dtool-input-prepend,
.dtool-input-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: calc(var(--height) - var(--border-width) * 2) !important;
}

.dtool-input-append,
.dtool-input-prepend {
    background-color: var(--dtool-block-title-bg-color);
    color: var(--dtool-info-color);
}

.dtool-input-prepend {
    padding: 0 var(--dtool-input-prepend-padding);
    border-right: var(--border-width) solid var(--form-element-border-color);
}

.dtool-input-append {
    padding: 0 var(--dtool-input-append-padding);
    border-left: var(--border-width) solid var(--form-element-border-color);
}

.dtool-input-prefix {
    padding-right: 0;
}

.dtool-input-suffix {
    padding-left: 0;
}

.dtool-input-suffix,
.dtool-input-prefix {
    color: var(--form-element-placeholder-color);
    padding: 0 0.4rem;
}

.dtool-input-left,
.dtool-input-right {
    position: absolute;
    top: 1px;
}

.dtool-input-left {
    left: 2px;
}

.dtool-input-right {
    right: 2px;
}

:is(.dtool-input-append, .dtool-input-prepend) :is(.dtool-select, .dtool-button) {
    --height: calc(var(--dtool-form-item-height) - 2px);
    --border-width: 0px;
}
</style>
