<template>
    <div
        class="dtool-select"
        :data-size="size"
        :data-type="type"
        :data-disabled="disabled ? 'y' : 'n'"
        :style="style"
        ref="container"
    >
        <details ref="details">
            <summary aria-haspopup="listbox" role="button" class="dtool-select-summary">{{ placeholderValue }}</summary>
            <ul role="listbox" class="dtool-select-option-hidden" v-if="!dialog">
                <li v-if="filterable" class="dtool-select-search-item" @click.stop>
                    <input
                        ref="searchInput"
                        v-model="searchKeyword"
                        class="dtool-select-search-input"
                        :placeholder="filterPlaceholder"
                    />
                </li>
                <li
                    v-for="item in filteredOptions"
                    :key="item.value"
                    role="option"
                    :aria-selected="item.value === modelValue"
                >
                    <a
                        :class="item.value === modelValue ? 'dtool-select-option-current' : ''"
                        @click="selected = item.value"
                    >
                        {{ item.label }}{{ item.description !== "" ? ` - ${item.description}` : "" }}
                    </a>
                </li>
                <li v-if="filterable && filteredOptions.length === 0" class="dtool-select-no-result">
                    No results
                </li>
            </ul>
        </details>
        <div class="dtool-select-left">
            <template v-if="label !== '' && type === 'general'">
                <div class="dtool-select-prepend" :class="label !== '' ? `dtool-input-label` : ``">{{ label }}</div>
            </template>
        </div>
        <Modal v-model="dialogShow" :title="label" padding="20px 10px" width="85%" @close="close">
            <div v-if="filterable" style="margin-bottom: 10px; padding: 0 10px;">
                <input
                    v-model="searchKeyword"
                    class="dtool-select-dialog-search"
                    :placeholder="filterPlaceholder"
                />
            </div>
            <Align horizontal="center">
                <Button
                    :type="selected === item.value ? `primary` : `general`"
                    v-for="item in filteredOptions"
                    :key="item.value"
                    @click="selected = item.value"
                    :text="item.label"
                />
            </Align>
        </Modal>
    </div>
</template>

<script setup lang="ts">
// 下拉菜单
import { PropType, onMounted, StyleValue, onUnmounted, nextTick } from "vue";
import { isNumber, isString } from "lodash";
import { SelectOption, ComponentSizeType, SelectType, SelectValue } from "@/types";
import { sizeConvert, measureTextMaxWidth } from "@/components/util";

const props = defineProps({
    modelValue: {
        type: [String, Number],
        default: "__placeholder__",
    },
    placeholder: {
        type: String,
        default: "",
    },
    size: {
        type: String as PropType<ComponentSizeType>,
        default: "default",
    },
    type: {
        type: String as PropType<SelectType>,
        default: "general",
    },
    options: {
        type: Array as PropType<SelectOption>,
        default: [],
    },
    label: {
        type: String,
        default: "",
    },
    width: {
        type: [Number, String],
        default: "",
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    dialog: {
        type: Boolean,
        default: false,
    },
    disabledDialogClickClose: {
        type: Boolean,
        default: false,
    },
    center: {
        type: Boolean,
        default: true,
    },
    filterable: {
        type: Boolean,
        default: false,
    },
    filterPlaceholder: {
        type: String,
        default: "Search...",
    },
});
const emit = defineEmits<{
    (e: "update:modelValue", value: SelectValue): void;
    (e: "change", value: SelectValue): void;
}>();
const container = $ref<HTMLElement | null>(null);
const searchInput = $ref<HTMLInputElement | null>(null);
let selectLeftWidth = $ref(0);
let menuTextWidth = $ref(0);
const menuPosition = $ref<Record<"top" | "right" | "left" | "bottom", string>>({
    top: "unset",
    right: "unset",
    left: "unset",
    bottom: "unset",
});
let dialogShow = $ref(false);
let searchKeyword = $ref("");

const selected = $computed({
    get: () => props.modelValue,
    set: value => {
        emit("update:modelValue", value);
        emit("change", value);
        if (props.dialog && props.disabledDialogClickClose) {
            return;
        }
        close();
    },
});

const close = () => {
    container?.querySelector("details")?.removeAttribute("open");
};

const getOptions = $computed(() => {
    const items: Array<{ value: SelectValue; label: string; description: string }> = [];
    for (const item of props.options) {
        if (isNumber(item) || isString(item)) {
            items.push({ value: item, label: `${item}`, description: "" });
        } else {
            items.push({ value: item.value, label: `${item.label}`, description: item.description || "" });
        }
    }
    return items;
});

// 根据搜索关键词过滤选项
const filteredOptions = $computed(() => {
    if (!props.filterable || !searchKeyword.trim()) {
        return getOptions;
    }
    const keyword = searchKeyword.trim().toLowerCase();
    return getOptions.filter(item =>
        item.label.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
    );
});

const placeholderValue = $computed(() => {
    if (selected !== "__placeholder__") {
        return getOptions.find(item => item.value === selected)?.label || props.placeholder;
    }
    return props.placeholder;
});

const style = $computed(() => {
    const css: StyleValue = {};
    if (props.center) {
        css["--text-align"] = "center";
    }
    css.width = props.width ? sizeConvert(props.width) : `auto`;
    if (selectLeftWidth) {
        css["--dtool-select-left-padding"] = `${selectLeftWidth}px`;
    }
    if (menuTextWidth) {
        css["--dtool-select-menu-width"] = `${menuTextWidth}px`;
    }
    css["--dtool-select-menu-top"] = menuPosition.top;
    css["--dtool-select-menu-right"] = menuPosition.right;
    css["--dtool-select-menu-left"] = menuPosition.left;
    css["--dtool-select-menu-bottom"] = menuPosition.bottom;
    return css;
});

// 边距/菜单位置更新
const update = () => {
    if (!container) {
        return;
    }
    // 根据计算菜单宽度
    menuTextWidth = Math.max(
        measureTextMaxWidth(
            getOptions.map(item => item.label),
            "1rem",
        ),
        container.offsetWidth,
    );

    const boundingClientRect = container.getBoundingClientRect();
    // 菜单位置
    const top = boundingClientRect.top;
    const bottom = window.innerHeight - boundingClientRect.bottom;
    const left = boundingClientRect.left;
    const right = window.innerWidth - boundingClientRect.left - 20;
    const menuHeight = container.querySelector("ul")?.offsetHeight || 0;
    const menuWidth = menuTextWidth || 0;

    const isBottom = bottom > menuHeight || bottom > top;
    const isLeft = right > menuWidth;

    menuPosition.top = isBottom ? `${boundingClientRect.bottom}px` : "unset";
    menuPosition.bottom = isBottom ? `unset` : `calc(100vh - ${boundingClientRect.top}px)`;
    menuPosition.left = isLeft ? `${left}px` : "unset";
    menuPosition.right = isLeft ? `unset` : `${window.innerWidth - boundingClientRect.right}px`;

    // 边距
    selectLeftWidth = (container.querySelector(".dtool-select-left") as HTMLElement).offsetWidth;
};

const toggle = () => {
    if (container?.querySelector("ul")) {
        if (container.querySelector("details")?.open) {
            container.querySelector("ul")?.classList.remove("dtool-select-option-hidden");
            searchKeyword = ""; // 打开时清空搜索
            update();
            // 自动聚焦搜索框
            if (props.filterable) {
                nextTick(() => searchInput?.focus());
            }
        } else {
            container.querySelector("ul")?.classList.add("dtool-select-option-hidden");
        }
    }
    if (!props.dialog) {
        return;
    }
    dialogShow = !!container?.querySelector("details")?.open;
};
onMounted(async () => {
    await nextTick();
    update();
});
onMounted(() => {
    container?.querySelector("details")?.addEventListener("toggle", toggle);
});
onUnmounted(() => {
    container?.querySelector("details")?.removeEventListener("toggle", toggle);
});
</script>

<style>
.dtool-select {
    --dtool-select-menu-width: 1px;
    --form-element-spacing-vertical: 0.0625rem;
    --form-element-spacing-horizontal: 0.4rem;
    --text-align: unset;
    --dtool-select-left-padding: 0px;
    --dtool-select-menu-top: unset;
    --dtool-select-menu-right: unset;
    --dtool-select-menu-left: unset;
    --dtool-select-menu-bottom: unset;

    position: relative;
    display: inline-flex;
    --height: var(--dtool-form-item-height);
    width: auto;
    height: var(--height);
    font-size: var(--dtool-form-font-size);
}

.dtool-select[data-disabled="y"] {
    --border-color: var(--form-element-disabled-border-color);
}

.dtool-select details {
    width: 100%;
}

.dtool-select details .dtool-select-summary[role="button"] {
    height: 100%;
    width: 100%;
    display: inline-grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    text-align: var(--text-align);
    padding-top: 0;
    padding-bottom: 0;
    font-size: var(--dtool-form-font-size);
    padding-left: calc(var(--dtool-select-left-padding) + var(--form-element-spacing-horizontal)) !important;
    padding-right: var(--form-element-spacing-horizontal);
    border-radius: var(--dtool-radius-control);
}

.dtool-select ul[role="listbox"] {
    --dtool-form-font-size: 0.875rem;
    --form-element-spacing-vertical: 0.8rem;
    --form-element-spacing-horizontal: 0.9rem;
    position: fixed;
    z-index: 1000;
    top: var(--dtool-select-menu-top);
    right: var(--dtool-select-menu-right);
    bottom: var(--dtool-select-menu-bottom);
    left: var(--dtool-select-menu-left);
    box-sizing: border-box;
    min-width: calc(var(--dtool-select-menu-width));
    max-height: 14rem;
    margin: 0;
    padding: var(--dtool-space-1);
    overflow-y: auto;
    border: 1px solid var(--dtool-border-subtle);
    border-radius: var(--dtool-radius-card);
    background: var(--dtool-surface-elevated);
    box-shadow: var(--dtool-shadow-float);
    list-style: none;
    font-size: var(--dtool-form-font-size);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.dtool-select ul[role="listbox"] > li {
    margin: 0;
    padding: 0;
    list-style: none;
}

.dtool-select ul[role="listbox"].dtool-select-option-hidden {
    right: -100000px;
}

.dtool-select details .dtool-select-summary + ul li a {
    display: block;
    box-sizing: border-box;
    padding: 0.55rem 0.75rem;
    overflow: unset;
    border-radius: var(--dtool-radius-sm);
    background: var(--dtool-surface-elevated);
    color: var(--dtool-text-primary);
    text-decoration: none;
    text-overflow: unset;
    white-space: normal;
    cursor: pointer;
}

.dtool-select ul[role="listbox"] li a:hover,
.dtool-select ul[role="listbox"] li a:focus-visible,
.dtool-select ul[role="listbox"] li a.dtool-select-option-current {
    background: var(--dtool-surface-hover);
    color: var(--dtool-accent);
}

.dtool-select[data-type="general"] details .dtool-select-summary {
    --background-color: var(--dtool-background-color);
    --border-color: var(--dtool-border-color);
    --color: var(--dtool-color-primary);
}

.dtool-select[data-type="general"] details .dtool-select-summary:is([aria-current], :hover, :active, :focus) {
    --border-color: var(--dtool-primary);
    --color: var(--dtool-primary);
}

.dtool-select[data-type="general"] details .dtool-select-summary[role="button"]::after {
    background-image: var(--icon-chevron);
}

.dtool-select details .dtool-select-summary::after {
    margin-inline-start: 0.2rem;
}

.dtool-select .dtool-select-left {
    position: absolute;
    top: 1px;
    left: 2px;
}

.dtool-select .dtool-select-prepend {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 0.4rem;
    height: calc(var(--height) - var(--border-width) * 2) !important;
    background-color: var(--dtool-block-title-bg-color);
    color: var(--dtool-info-color);
    border-right: var(--border-width) solid var(--form-element-border-color);
}

.dtool-select details[open] .dtool-select-summary::after {
    transform: rotate(180deg);
}

/* 搜索输入框样式 */
.dtool-select-search-item {
    padding: 0.3rem 0.6rem 0.2rem !important;
    position: sticky;
    top: 0;
    background: var(--dtool-background-color);
    z-index: 1;
    border-bottom: 1px solid var(--dtool-border-color);
    margin-bottom: 0;
}

.dtool-select-search-input {
    width: 100%;
    padding: 0.2rem 0;
    border: none;
    border-radius: 0;
    font-size: 0.8rem;
    height: auto;
    --form-element-spacing-vertical: 0.1rem;
    outline: none;
    background: transparent;
    color: var(--dtool-color-primary);
    box-shadow: none;
    margin: 0;
}

.dtool-select-search-input::placeholder {
    color: var(--dtool-info-color);
    opacity: 0.6;
    font-size: 0.75rem;
}

.dtool-select-search-input:focus {
    border: none;
    box-shadow: none;
}

/* 无搜索结果提示 */
.dtool-select-no-result {
    padding: 0.5rem 0.9rem !important;
    color: var(--dtool-info-color);
    font-size: 0.8rem;
    text-align: center;
    cursor: default;
}

/* dialog 模式搜索框 */
.dtool-select-dialog-search {
    width: 100%;
    padding: 0.4rem 0.6rem;
    border: 1px solid var(--dtool-border-color);
    border-radius: 4px;
    font-size: 0.85rem;
    outline: none;
    background: var(--dtool-background-color);
    color: var(--dtool-color-primary);
}

.dtool-select-dialog-search:focus {
    border-color: var(--dtool-primary);
}
</style>
