<template>
    <div class="dtool-tool-navigation">
        <nav class="dtool-category-nav" :aria-label="$t('main_tools_lists')">
            <div ref="categoryContainer" class="dtool-category-list" @wheel="scrollCategoryList">
                <button
                    v-for="name in allCategories"
                    :key="name"
                    type="button"
                    class="dtool-category-button"
                    :class="selectedCategory === name ? 'dtool-category-button-current' : ''"
                    :aria-current="selectedCategory === name ? 'page' : undefined"
                    @click="selectCategory(name)"
                >
                    {{ $t(`main_category_${name}`) }}
                </button>
            </div>
        </nav>

        <nav class="dtool-tool-nav" :aria-label="categoryLabel">
            <div ref="toolContainer" class="dtool-tool-list" @wheel="scrollToolList">
                <button
                    v-for="name in categoryTools"
                    :key="name"
                    type="button"
                    class="dtool-tool-button"
                    :class="storeOperate.items.tool === name ? 'dtool-tool-button-current' : ''"
                    :aria-current="storeOperate.items.tool === name ? 'page' : undefined"
                    @click="selectTool(name)"
                >
                    <span class="dtool-tool-button-label">{{ $t(`tool_${name}`) }}</span>
                    <AiBadge v-if="toolSupportsAi(name)" variant="inline"/>
                </button>
            </div>
        </nav>

        <div v-if="features.length > 1" class="dtool-feature-tabs" role="tablist" :aria-label="toolLabel">
            <button
                v-for="feature in features"
                :key="`${storeOperate.items.tool}-${feature.name}`"
                type="button"
                role="tab"
                class="dtool-feature-tab"
                :class="storeOperate.items.feature === feature.name ? 'dtool-feature-tab-current' : ''"
                :aria-selected="storeOperate.items.feature === feature.name"
                @click="selectFeature(feature)"
            >
                {{ $t(`tool_${storeOperate.items.tool}_${feature.name}`) }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import {computed, nextTick, onMounted, ref, watch} from "vue"
import {categories, categoryExists, FeatureInterface, getCategory, getTool, toolExists, ToolType} from "@/config"
import useOperate from "@/store/operate"
import useSetting from "@/store/setting"
import AiBadge from "@/components/AiBadge.vue"
import {toolSupportsAi} from "@/helper/ai"

const storeOperate = useOperate()
const storeSetting = useSetting()
const categoryContainer = ref<HTMLElement | null>(null)
const toolContainer = ref<HTMLElement | null>(null)
const selectedCategory = ref(storeOperate.items.category || "common")
const allCategories = ["common", ...categories.map(({name}) => name)]

const categoryTools = computed<ToolType[]>(() => {
    if (categoryExists(selectedCategory.value)) {
        return getCategory(selectedCategory.value).tools.map(({name}) => name)
    }
    return storeOperate.getSmartCommon(storeSetting.items.common)
})

const categoryLabel = computed(() => $t(`main_category_${selectedCategory.value}`))
const toolLabel = computed(() => toolExists(storeOperate.items.tool) ? $t(`tool_${storeOperate.items.tool}`) : storeOperate.items.tool)
const features = computed(() => {
    return toolExists(storeOperate.items.tool) && !getTool(storeOperate.items.tool).isSimple()
        ? getTool(storeOperate.items.tool).features
        : []
})

const centerItem = (container: HTMLElement | null, selector: string) => {
    const item = container?.querySelector<HTMLElement>(selector)
    if (!container || !item) {
        return
    }
    container.scrollLeft = item.offsetLeft - (container.clientWidth - item.offsetWidth) / 2
}

const revealActiveItem = async () => {
    await nextTick()
    centerItem(categoryContainer.value, ".dtool-category-button-current")
    centerItem(toolContainer.value, ".dtool-tool-button-current")
    window.dispatchEvent(new Event("resize"))
}

const scrollContainer = (event: WheelEvent, container: HTMLElement | null) => {
    if (!container || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
        return
    }
    const maxScroll = container.scrollWidth - container.clientWidth
    if (maxScroll <= 0) {
        return
    }
    const nextScroll = container.scrollLeft + event.deltaY
    if ((event.deltaY < 0 && container.scrollLeft <= 0) || (event.deltaY > 0 && container.scrollLeft >= maxScroll - 1)) {
        return
    }
    event.preventDefault()
    container.scrollLeft = Math.max(0, Math.min(maxScroll, nextScroll))
}

const scrollCategoryList = (event: WheelEvent) => scrollContainer(event, categoryContainer.value)
const scrollToolList = (event: WheelEvent) => scrollContainer(event, toolContainer.value)

const selectCategory = (name: string) => {
    selectedCategory.value = name
    const recentTool = storeOperate.getRecently()
        .find(feature => categoryTools.value.includes(feature.tool.name))?.tool.name || ""
    const previousTool = categoryExists(name) ? storeOperate.getCategoryLastTool(name) : ""
    selectTool(previousTool || recentTool || categoryTools.value[0])
}

const selectTool = (name: string) => {
    if (!toolExists(name)) {
        return
    }
    storeOperate.redirectTool(name, storeOperate.getToolLastFeature(name), selectedCategory.value)
}

const selectFeature = (feature: FeatureInterface) => {
    storeOperate.redirectTool(storeOperate.items.tool, feature.name, storeOperate.items.category)
}

watch(() => ({tool: storeOperate.items.tool, category: storeOperate.items.category}), ({tool, category}) => {
    if (category && category !== selectedCategory.value) {
        selectedCategory.value = category
        return
    }
    if (!categoryTools.value.includes(tool as ToolType)) {
        selectedCategory.value = category || "common"
    }
})

watch([selectedCategory, () => storeOperate.items.tool, () => storeOperate.items.feature], revealActiveItem, {immediate: true})
onMounted(revealActiveItem)
</script>

<style scoped>
.dtool-tool-navigation {
    display: flex;
    min-width: 0;
    flex-direction: column;
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface);
}

.dtool-category-nav,
.dtool-tool-nav {
    min-width: 0;
    padding: 0 var(--dtool-space-4);
}

.dtool-category-nav {
    border-bottom: 1px solid var(--dtool-border-subtle);
}

.dtool-category-list,
.dtool-tool-list,
.dtool-feature-tabs {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: var(--dtool-space-1);
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scrollbar-width: thin;
}

.dtool-category-list {
    min-height: 2.75rem;
}

.dtool-tool-list {
    min-height: 3.25rem;
    padding: 0.375rem 0;
    scroll-behavior: smooth;
    scroll-snap-type: x proximity;
}

.dtool-category-button,
.dtool-tool-button,
.dtool-feature-tab {
    width: auto;
    flex: 0 0 auto;
    min-height: 2rem;
    border: 1px solid transparent;
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-footnote);
    white-space: nowrap;
}

.dtool-category-button {
    padding: 0 var(--dtool-space-3);
    border-radius: 999px;
    background: transparent;
}

.dtool-tool-button {
    display: inline-flex;
    align-items: center;
    gap: var(--dtool-space-2);
    padding: 0 var(--dtool-space-3);
    border-color: var(--dtool-border-subtle);
    border-radius: var(--dtool-radius-control);
    background: var(--dtool-surface-secondary);
    scroll-snap-align: start;
}

.dtool-category-button:hover,
.dtool-feature-tab:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-tool-button:hover {
    border-color: var(--dtool-border-strong);
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-category-button-current {
    border-color: color-mix(in srgb, var(--dtool-accent) 24%, transparent);
    background: var(--dtool-accent-soft);
    color: var(--dtool-accent);
    font-weight: 600;
}

.dtool-tool-button-current {
    border-color: color-mix(in srgb, var(--dtool-accent) 36%, var(--dtool-border-subtle));
    background: var(--dtool-accent-soft);
    color: var(--dtool-accent);
    font-weight: 600;
}

.dtool-tool-button-label {
    max-width: 12rem;
    overflow: hidden;
    text-overflow: ellipsis;
}

.dtool-feature-tabs {
    min-height: 2.5rem;
    padding: 0 var(--dtool-space-4);
    border-top: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
}

.dtool-feature-tab {
    padding: 0 var(--dtool-space-3);
    border-radius: var(--dtool-radius-sm);
    background: transparent;
}

.dtool-feature-tab-current {
    border-color: var(--dtool-border-subtle);
    background: var(--dtool-surface-elevated);
    color: var(--dtool-text-primary);
    font-weight: 600;
}

@media (max-width: 640px) {
    .dtool-category-nav,
    .dtool-tool-nav,
    .dtool-feature-tabs {
        padding-right: var(--dtool-space-2);
        padding-left: var(--dtool-space-2);
    }

    .dtool-category-button,
    .dtool-tool-button,
    .dtool-feature-tab {
        min-height: var(--dtool-touch-target);
    }

    .dtool-tool-button-label {
        max-width: 9rem;
    }
}
</style>
