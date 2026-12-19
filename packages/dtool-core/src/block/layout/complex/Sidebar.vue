<template>
    <aside class="dtool-sidebar" :aria-label="$t('main_tools_lists')">
        <button type="button" class="dtool-sidebar-brand" @click="openProject">
            <img :src="brandLogo" alt="" class="dtool-sidebar-logo"/>
            <span class="dtool-sidebar-brand-copy">
                <strong>Dtool</strong>
                <small>{{ $t("main_app_tagline") }}</small>
            </span>
        </button>

        <div class="dtool-sidebar-section-label">{{ $t("main_tools_lists") }}</div>
        <nav class="dtool-sidebar-categories" :aria-label="$t('main_tools_lists')">
            <button
                v-for="name in allCategories"
                :key="name"
                type="button"
                class="dtool-sidebar-category"
                :class="selectedCategory === name ? 'dtool-sidebar-item-current' : ''"
                :aria-current="selectedCategory === name ? 'page' : undefined"
                @click="selectCategory(name)"
            >
                <span>{{ $t(`main_category_${name}`) }}</span>
                <span class="dtool-sidebar-count">{{ categoryCount(name) }}</span>
            </button>
        </nav>

        <div class="dtool-sidebar-divider"></div>
        <div class="dtool-sidebar-section-label dtool-sidebar-tools-label">
            {{ $t(`main_category_${selectedCategory}`) }}
        </div>
        <nav class="dtool-sidebar-tools" :aria-label="$t(`main_category_${selectedCategory}`)">
            <button
                v-for="name in categoryTools"
                :key="name"
                type="button"
                class="dtool-sidebar-tool"
                :class="storeOperate.items.tool === name ? 'dtool-sidebar-tool-current' : ''"
                :aria-current="storeOperate.items.tool === name ? 'page' : undefined"
                @click="selectTool(name)"
            >
                <span class="dtool-sidebar-tool-name">{{ $t(`tool_${name}`) }}</span>
                <AiBadge v-if="toolSupportsAi(name)" variant="inline"/>
            </button>
        </nav>

        <footer class="dtool-sidebar-footer">
            <span>MIT</span>
            <a href="https://github.com/bytehola/Dtool" target="_blank" rel="noreferrer">{{ $t("main_ui_issues") }}</a>
        </footer>
    </aside>
</template>

<script setup lang="ts">
import {computed, nextTick, ref, watch} from "vue"
import {categories, categoryExists, getCategory, toolExists} from "@/config"
import useOperate from "@/store/operate"
import useSetting from "@/store/setting"
import AiBadge from "@/components/AiBadge.vue"
import {toolSupportsAi} from "@/helper/ai"
import {openUrl} from "@/helper/helper"

const storeOperate = useOperate()
const storeSetting = useSetting()
const brandLogo = new URL("icon/icon_utools.png", document.baseURI).href
const allCategories = ["common", ...categories.map(({name}) => name)]
const selectedCategory = ref(storeOperate.items.category || "common")

const categoryTools = computed(() => {
    if (categoryExists(selectedCategory.value)) {
        return getCategory(selectedCategory.value).tools.map(({name}) => name)
    }
    return storeOperate.getSmartCommon(storeSetting.items.common)
})

const categoryCount = (name: string) => {
    if (categoryExists(name)) {
        return getCategory(name).tools.length
    }
    return storeOperate.getSmartCommon(storeSetting.items.common).length
}

const selectCategory = (name: string) => {
    selectedCategory.value = name
    const previousTool = categoryExists(name)
        ? storeOperate.getCategoryLastTool(name)
        : storeOperate.getSmartCommon(storeSetting.items.common).find(tool => storeOperate.getRecently().some(item => item.tool.name === tool)) || ""
    selectTool(previousTool || categoryTools.value[0])
}

const selectTool = (name: string) => {
    if (!toolExists(name)) {
        return
    }
    storeOperate.redirectTool(name, storeOperate.getToolLastFeature(name), selectedCategory.value)
}

const openProject = () => openUrl("https://github.com/bytehola/Dtool")

watch(() => ({tool: storeOperate.items.tool, category: storeOperate.items.category}), ({tool, category}) => {
    if (category && category !== selectedCategory.value) {
        selectedCategory.value = category
        return
    }
    if (!categoryTools.value.includes(tool as any)) {
        selectedCategory.value = category || "common"
    }
})

watch(selectedCategory, async () => {
    await nextTick()
    window.dispatchEvent(new Event("resize"))
}, {immediate: true})
</script>

<style scoped>
.dtool-sidebar {
    display: flex;
    min-width: 0;
    flex-direction: column;
    box-sizing: border-box;
    padding: var(--dtool-space-3) var(--dtool-space-2);
    border-right: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
    color: var(--dtool-text-primary);
}

.dtool-sidebar-brand {
    display: flex;
    align-items: center;
    gap: var(--dtool-space-2);
    width: 100%;
    min-height: 3.25rem;
    padding: 0 var(--dtool-space-2);
    border: 0;
    border-radius: var(--dtool-radius-control);
    background: transparent;
    color: inherit;
    text-align: left;
}

.dtool-sidebar-brand:hover {
    background: var(--dtool-surface-hover);
}

.dtool-sidebar-logo {
    width: 2rem;
    height: 2rem;
    border-radius: 0.55rem;
}

.dtool-sidebar-brand-copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
}

.dtool-sidebar-brand-copy strong {
    font-size: var(--dtool-font-callout);
    letter-spacing: -0.01em;
}

.dtool-sidebar-brand-copy small {
    overflow: hidden;
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-footnote);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.dtool-sidebar-section-label {
    padding: var(--dtool-space-4) var(--dtool-space-2) var(--dtool-space-2);
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-caption);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
}

.dtool-sidebar-categories,
.dtool-sidebar-tools {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.dtool-sidebar-categories {
    flex: none;
}

.dtool-sidebar-tools {
    min-height: 0;
    overflow-y: auto;
}

.dtool-sidebar-category,
.dtool-sidebar-tool {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: var(--dtool-space-2);
    min-height: 2rem;
    padding: 0 var(--dtool-space-2);
    border: 1px solid transparent;
    border-radius: var(--dtool-radius-sm);
    background: transparent;
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-body);
    text-align: left;
}

.dtool-sidebar-category:hover,
.dtool-sidebar-tool:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-sidebar-item-current,
.dtool-sidebar-tool-current {
    border-color: color-mix(in srgb, var(--dtool-accent) 24%, transparent);
    background: var(--dtool-accent-soft);
    color: var(--dtool-accent);
    font-weight: 600;
}

.dtool-sidebar-count {
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-caption);
    font-variant-numeric: tabular-nums;
}

.dtool-sidebar-tool-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.dtool-sidebar-divider {
    flex: none;
    height: 1px;
    margin: var(--dtool-space-3) var(--dtool-space-2) 0;
    background: var(--dtool-border-subtle);
}

.dtool-sidebar-tools-label {
    padding-top: var(--dtool-space-3);
}

.dtool-sidebar-footer {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--dtool-space-2);
    padding: var(--dtool-space-3) var(--dtool-space-2) 0;
    border-top: 1px solid var(--dtool-border-subtle);
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-caption);
}

.dtool-sidebar-footer a {
    overflow: hidden;
    color: var(--dtool-text-secondary);
    text-decoration: none;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.dtool-sidebar-footer a:hover {
    color: var(--dtool-accent);
}

@media (max-width: 1100px) {
    .dtool-sidebar {
        display: none;
    }
}
</style>
