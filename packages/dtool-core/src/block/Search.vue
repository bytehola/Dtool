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
                <Icon name="search" :size="12"/>
            </template>
        </Input>
        <ul
            id="dtool-search-results"
            class="dtool-search-block"
            :style="menuStyle"
            v-if="isInput"
            role="listbox"
        >
            <li
                v-for="(item, index) in items"
                :id="`dtool-search-option-${index}`"
                :key="`${item.tool}-${item.feature}`"
                role="option"
                :aria-selected="index === selectIndex"
                :class="index === selectIndex ? `dtool-search-active` : ''"
                @mousedown.prevent
                @click="select(index)"
                @mouseover="selectIndex = index"
            >
                <span class="dtool-search-item-label">{{ item.label }}</span>
                <AiBadge v-if="item.isAi" variant="inline" />
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from "vue"
import {toolKeywords} from "@/buildDataTemp"
import {getTool, FeatureInterface} from "@/config"
import useOperate from "@/store/operate"
import useSetting from "@/store/setting"
import AiBadge from "@/components/AiBadge.vue"
import {featureSupportsAi} from "@/helper/ai"

const setting = useSetting()
const operate = useOperate()
const root = ref<HTMLElement | null>(null)
const input = ref("")
const isInput = ref(false)
const selectIndex = ref(0)
const inputElement = ref<HTMLInputElement | null>(null)
const searchWidth = ref(window.innerWidth <= 480 ? 90 : window.innerWidth <= 768 ? 120 : 150)

const searchStyle = computed(() => ({width: `${searchWidth.value}px`}))
const menuPosition = ref({top: "0px", left: "0px"})
const menuStyle = computed(() => ({
    top: menuPosition.value.top,
    left: menuPosition.value.left,
}))

const items = computed(() => {
    let lists: FeatureInterface[]
    if (input.value === "") {
        lists = [
            ...(new Set([
                ...operate.getRecently(),
                ...operate.getSmartCommon(setting.items.common).map(name => getTool(name).firstFeature()),
            ])),
        ]
    } else {
        lists = toolKeywords
            .filter(item => item.search.join(",").includes(input.value.toLowerCase()))
            .map(item => getTool(item.name).getFeature(item.feature))
    }
    if (lists.length === 0) {
        return [{label: $t("main_ui_null"), tool: "", feature: "", isAi: false}]
    }
    return lists.slice(0, 15).map(feature => {
        const tool = feature.tool
        return {
            label: `${$t(`tool_${tool.name}`)}${tool.isSimple() ? "" : ` - ${$t(`tool_${tool.name}_${feature.name}`)}`}`,
            tool: tool.name,
            feature: feature.name,
            isAi: featureSupportsAi(tool.name, feature.name),
        }
    })
})

const updateMenuPosition = () => {
    const rect = root.value?.getBoundingClientRect()
    if (!rect) {
        return
    }
    const menuWidth = window.innerWidth <= 480 ? 160 : window.innerWidth <= 768 ? 180 : 220
    menuPosition.value = {
        top: `${Math.round(rect.bottom + 4)}px`,
        left: `${Math.max(8, Math.round(rect.right - menuWidth))}px`,
    }
}

const open = () => {
    updateMenuPosition()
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
        operate.redirectTool(tool, feature, "", "", keyword)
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

const updateSearchWidth = () => {
    searchWidth.value = window.innerWidth <= 480 ? 90 : window.innerWidth <= 768 ? 120 : 150
    if (isInput.value) {
        updateMenuPosition()
    }
}
const handleDocumentPointerDown = (event: PointerEvent) => {
    if (!root.value?.contains(event.target as Node)) {
        close()
    }
}

watch(input, () => {
    selectIndex.value = 0
}, {immediate: true})

onMounted(() => {
    window.addEventListener("resize", updateSearchWidth)
    document.addEventListener("pointerdown", handleDocumentPointerDown)
})
onUnmounted(() => {
    window.removeEventListener("resize", updateSearchWidth)
    document.removeEventListener("pointerdown", handleDocumentPointerDown)
})
</script>

<style>
.dtool-search {
    position: relative;
    display: inline-flex;
    min-width: 0;
}

.dtool-search .dtool-input {
    width: 100%;
}

.dtool-search-block {
    position: fixed;
    z-index: 1000;
    width: 220px;
    max-height: 18rem;
    margin: 0;
    padding: 5px 0 0;
    overflow-y: auto;
    border: var(--border-width) solid var(--dropdown-border-color);
    border-radius: var(--border-radius);
    background-color: var(--dropdown-background-color);
    box-shadow: var(--card-box-shadow);
    color: var(--dropdown-color);
    list-style: none;
    white-space: nowrap;
}

.dtool-search-block li {
    display: flex;
    width: 100%;
    min-height: 1.9rem;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 0;
    padding: 0 10px;
    background-color: var(--dropdown-background-color);
    color: var(--dropdown-color);
    cursor: pointer;
    line-height: 1.9rem;
    list-style: none;
}

.dtool-search-item-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}

.dtool-search-block li.dtool-search-active {
    background-color: var(--dropdown-hover-background-color);
}

@media (max-width: 768px) {
    .dtool-search-block {
        width: 180px;
        font-size: 0.8rem;
    }

    .dtool-search-block li {
        min-height: 2.2rem;
        padding-left: 8px;
        line-height: 2.2rem;
    }
}

@media (max-width: 480px) {
    .dtool-search-block {
        width: 160px;
        font-size: 0.75rem;
    }
}
</style>
