<template>
    <div ref="root" class="dtool-search" :style="searchStyle">
        <Input
            size="small"
            width="100%"
            :placeholder="$t(`main_search_placeholder`)"
            :aria-label="$t(`main_search_placeholder`)"
            v-model="input"
            role="combobox"
            aria-autocomplete="list"
            :aria-expanded="isInput"
            aria-controls="dtool-search-results"
            :aria-activedescendant="isInput && items.length > 0 ? `dtool-search-option-${selectIndex}` : undefined"
            @load="load"
            @focus="open"
            @keydown.enter.prevent="keyupEnter"
            @keydown.up.prevent="keyupUp"
            @keydown.down.prevent="keyupDown"
            @keydown.esc.prevent="close"
        >
            <template #suffix>
                <Icon name="search" :size="14"/>
            </template>
        </Input>
        <ul
            id="dtool-search-results"
            class="dtool-search-block"
            v-if="isInput"
            role="listbox"
        >
            <li
                v-for="(item,index) in items"
                :id="`dtool-search-option-${index}`"
                role="option"
                :aria-selected="index === selectIndex"
                :class="index === selectIndex ? `dtool-search-active` : ''"
                @mousedown.prevent
                @click="select(index)"
                :key="`${item.tool}-${item.feature}`"
                @mouseover="selectIndex = index"
            >
                <span class="dtool-search-item-label">{{ item.label }}</span>
                <AiBadge v-if="item.isAi" variant="inline" />
            </li>
        </ul>
    </div>
</template>
<script setup lang="ts">
import {toolKeywords} from "@/buildDataTemp";
import {getTool, FeatureInterface} from "@/config";
import useOperate from "@/store/operate";
import useSetting from "@/store/setting";
import {computed, onMounted, onUnmounted, ref, watch} from "vue";
import AiBadge from "@/components/AiBadge.vue";
import {featureSupportsAi} from "@/helper/ai";
import {sizeConvert} from "@/components/util";

const props = defineProps({
    width: {
        type: [String, Number],
        default: "20rem",
    },
})

const setting = useSetting()
const operate = useOperate()
const root = ref<HTMLElement | null>(null)
const input = ref("")
const inputElement = ref<HTMLInputElement | null>(null)
const isInput = ref(false)
const selectIndex = ref(0)

const searchStyle = computed(() => ({width: sizeConvert(props.width)}))

const items = computed(() => {
    let lists: FeatureInterface[]
    if (input.value === "") {
        lists = [
            ...(new Set(
                    [
                        ...operate.getRecently(),
                        ...operate.getSmartCommon(setting.items.common).map(name => {
                            return getTool(name).firstFeature()
                        })
                    ]
                )
            )
        ]
    } else {
        lists = toolKeywords.filter((item) => item.search.join(",").includes(input.value.toLowerCase())).map(item => {
            return getTool(item.name).getFeature(item.feature)
        })
    }
    if (lists.length === 0) {
        return [{label: $t(`main_ui_null`), tool: "", feature: "", isAi: false}]
    }
    return lists.slice(0, 15).map(feature => {
        const tool = feature.tool
        return {
            label: `${$t(`tool_${tool.name}`)}${tool.isSimple() ? `` : ` - ${$t(`tool_${tool.name}_${feature.name}`)}`}`,
            tool: tool.name,
            feature: feature.name,
            isAi: featureSupportsAi(tool.name, feature.name)
        }
    })
})

const open = () => {
    isInput.value = true
    selectIndex.value = 0
}

const close = () => {
    input.value = ""
    isInput.value = false
    selectIndex.value = 0
}

const load = (element: HTMLInputElement) => {
    inputElement.value = element
}

const select = (index: number) => {
    if (items.value.length === 0 || items.value.length - 1 < index) {
        return
    }
    const {tool, feature} = items.value[index]
    const keyword = input.value
    if (tool !== "") {
        operate.redirectTool(tool, feature, '', '', keyword)
    }
    inputElement.value?.blur()
    close()
}

const keyupEnter = () => select(selectIndex.value)
const keyupUp = () => {
    if (items.value.length === 0) {
        return
    }
    selectIndex.value = selectIndex.value === 0 ? items.value.length - 1 : selectIndex.value - 1
}
const keyupDown = () => {
    if (items.value.length === 0) {
        return
    }
    selectIndex.value = selectIndex.value === items.value.length - 1 ? 0 : selectIndex.value + 1
}

const handleDocumentPointerDown = (event: PointerEvent) => {
    if (!root.value?.contains(event.target as Node)) {
        close()
    }
}

watch(input, () => {
    selectIndex.value = 0
}, {immediate: true})

onMounted(() => document.addEventListener("pointerdown", handleDocumentPointerDown))
onUnmounted(() => document.removeEventListener("pointerdown", handleDocumentPointerDown))
</script>
<style scoped>
.dtool-search {
    position: relative;
    display: inline-flex;
    min-width: 0;
    max-width: 100%;
}

.dtool-search :deep(.dtool-input) {
    width: 100%;
}

.dtool-search-block {
    position: absolute;
    z-index: 200;
    top: calc(100% + 6px);
    right: 0;
    left: 0;
    min-width: min(22rem, calc(100vw - 2rem));
    max-height: min(22rem, 60vh);
    margin: 0;
    padding: 6px;
    overflow-y: auto;
    border: 1px solid var(--dtool-border-subtle);
    border-radius: var(--dtool-radius-card);
    background: var(--dtool-surface-elevated);
    box-shadow: var(--dtool-shadow-float);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
    list-style: none;
}

.dtool-search-block li {
    display: flex;
    min-height: 2.25rem;
    align-items: center;
    justify-content: space-between;
    gap: var(--dtool-space-2);
    margin: 0;
    padding: 6px 10px;
    border-radius: var(--dtool-radius-sm);
    color: var(--dtool-text-primary);
    font-size: var(--dtool-font-body);
    line-height: 1.35;
    white-space: normal;
    cursor: pointer;
}

.dtool-search-item-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}

.dtool-search-block li.dtool-search-active {
    background: var(--dtool-surface-hover);
}

@media (max-width: 768px) {
    .dtool-search-block {
        min-width: min(20rem, calc(100vw - 1rem));
    }
}
</style>
