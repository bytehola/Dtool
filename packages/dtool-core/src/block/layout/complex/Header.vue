<template>
    <div class="dtool-header-shell">
    <header class="dtool-topbar">
        <div class="dtool-topbar-identity">
            <span class="dtool-compact-menu">
                <Icon
                    interactive
                    hover
                    name="common"
                    :size="18"
                    :tooltip="$t('main_tools_lists')"
                    @click="openTools = !openTools"
                />
            </span>
            <div class="dtool-breadcrumb" :aria-label="$t('main_tools_lists')">
                <span class="dtool-breadcrumb-category">{{ categoryLabel }}</span>
                <span class="dtool-breadcrumb-separator">/</span>
                <strong class="dtool-breadcrumb-tool">{{ toolLabel }}</strong>
                <AiBadge v-if="toolSupportsAi(storeOperate.items.tool)" variant="inline"/>
            </div>
        </div>

        <div class="dtool-topbar-search" role="search">
            <Search width="100%"/>
        </div>

        <Align class="dtool-topbar-actions" :gap="'small'">
            <Icon interactive hover name="clear" :size="18" @click="event.dispatch('content_clear')" :tooltip="$t('main_content_clear')"/>
            <span class="dtool-history-anchor" :class="!storeSetting.items.history_icon_badge_hidden && historyExist ? 'dtool-history-exists' : ''">
                <Icon interactive hover name="history" :size="18" @click="openHistory = !openHistory" :tooltip="`${$t(`tool_${storeOperate.items.tool}`)} - ${$t('main_history')}`"/>
            </span>
            <Icon interactive hover name="setting" :size="18" @click="event.dispatch('open_setting')" :tooltip="$t('main_ui_setting')"/>
            <Icon interactive
                v-if="platform.isChromium() || platform.isFirefox() || platform.isWeb()"
                class="dtool-action-secondary"
                hover
                name="full"
                :size="18"
                :tooltip="$t('main_ui_open_full')"
                @click="openUrl()"
            />
            <Icon interactive
                v-if="platform.isDesktop()"
                class="dtool-action-secondary"
                hover
                name="devtools"
                :size="18"
                :tooltip="$t('main_ui_open_devtools')"
                @click="platform.runtime.call('toggleDevTools')"
            />
        </Align>
    </header>

    <nav class="dtool-compact-nav" :aria-label="$t('main_tools_lists')">
        <div class="dtool-compact-categories" ref="categoryContainer">
            <button
                v-for="name in allCategories"
                :key="name"
                type="button"
                class="dtool-compact-category"
                :class="selectedCategory === name ? 'dtool-compact-category-current' : ''"
                :aria-current="selectedCategory === name ? 'page' : undefined"
                @click="selectCategory(name)"
            >
                {{ $t(`main_category_${name}`) }}
            </button>
        </div>
        <Select
            class="dtool-compact-tool-select"
            :model-value="storeOperate.items.tool"
            :options="toolOptions"
            size="small"
            width="180"
            @update:model-value="selectTool"
        />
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

    <ExtendPage v-model="openHistory">
        <History/>
    </ExtendPage>
    <ExtendPage v-model="openTools">
        <Tools/>
    </ExtendPage>
    </div>
</template>

<script setup lang="ts">
import {computed, nextTick, onMounted, onUnmounted, ref, watch} from "vue"
import useOperate from "@/store/operate"
import useSetting from "@/store/setting"
import {categories, categoryExists, FeatureInterface, getCategory, getTool, toolExists} from "@/config"
import Search from "../../Search.vue"
import Tools from "../../Tools.vue"
import History from "../../History.vue"
import platform from "@/helper/platform"
import {openUrl} from "@/helper/helper"
import getHistoryInstance from "@/helper/history"
import event from "@/event"
import AiBadge from "@/components/AiBadge.vue"
import {toolSupportsAi} from "@/helper/ai"

const storeOperate = useOperate()
const storeSetting = useSetting()
const openTools = ref(false)
const openHistory = ref(false)
const historyExist = ref(false)
const categoryContainer = ref<HTMLElement | null>(null)
const selectedCategory = ref(storeOperate.items.category || "common")
const allCategories = ["common", ...categories.map(({name}) => name)]

const categoryTools = computed(() => {
    if (categoryExists(selectedCategory.value)) {
        return getCategory(selectedCategory.value).tools.map(({name}) => name)
    }
    return storeOperate.getSmartCommon(storeSetting.items.common)
})

const toolOptions = computed(() => categoryTools.value.map(name => ({
    value: name,
    label: $t(`tool_${name}`),
})))

const categoryLabel = computed(() => $t(`main_category_${selectedCategory.value}`))
const toolLabel = computed(() => toolExists(storeOperate.items.tool) ? $t(`tool_${storeOperate.items.tool}`) : storeOperate.items.tool)

const features = computed(() => {
    return toolExists(storeOperate.items.tool) && !getTool(storeOperate.items.tool).isSimple()
        ? getTool(storeOperate.items.tool).features
        : []
})

const selectCategory = (name: string) => {
    selectedCategory.value = name
    const recentTool = storeOperate.getRecently()
        .find(feature => categoryTools.value.includes(feature.tool.name))?.tool.name || ""
    const previousTool = categoryExists(name) ? storeOperate.getCategoryLastTool(name) : ""
    selectTool(previousTool || recentTool || categoryTools.value[0])
}

const selectTool = (name: string | number) => {
    const tool = `${name}`
    if (!toolExists(tool)) {
        return
    }
    storeOperate.redirectTool(tool, storeOperate.getToolLastFeature(tool), selectedCategory.value)
}

const selectFeature = (feature: FeatureInterface) => {
    storeOperate.redirectTool(storeOperate.items.tool, feature.name, storeOperate.items.category)
}

const updateHistoryExist = () => {
    historyExist.value = getHistoryInstance(storeOperate.items.tool, storeOperate.items.feature).length() > 0
}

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
    const activeCategory = categoryContainer.value?.querySelector<HTMLElement>(".dtool-compact-category-current")
    if (activeCategory && categoryContainer.value) {
        categoryContainer.value.scrollLeft = activeCategory.offsetLeft
            - (categoryContainer.value.clientWidth - activeCategory.offsetWidth) / 2
    }
    window.dispatchEvent(new Event("resize"))
}, {immediate: true})

onMounted(() => {
    updateHistoryExist()
    event.addListener(["tool_change", "history_change"], updateHistoryExist)
})

onUnmounted(() => {
    event.removeListener(["tool_change", "history_change"], updateHistoryExist)
})
</script>

<style scoped>
.dtool-header-shell {
    min-width: 0;
    background: var(--dtool-surface);
}

.dtool-topbar {
    display: grid;
    grid-template-columns: minmax(10rem, 1fr) minmax(15rem, 28rem) auto;
    grid-template-areas: "identity search actions";
    align-items: center;
    gap: var(--dtool-space-3);
    min-height: var(--dtool-topbar-height);
    padding: 0 var(--dtool-space-4);
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-elevated);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.dtool-topbar-identity {
    display: flex;
    grid-area: identity;
    min-width: 0;
    align-items: center;
    gap: var(--dtool-space-2);
}

.dtool-breadcrumb {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: var(--dtool-space-2);
    overflow: hidden;
}

.dtool-breadcrumb-category,
.dtool-breadcrumb-separator {
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-footnote);
    white-space: nowrap;
}

.dtool-breadcrumb-tool {
    overflow: hidden;
    color: var(--dtool-text-primary);
    font-size: var(--dtool-font-callout);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.dtool-topbar-search {
    grid-area: search;
    min-width: 0;
}

.dtool-topbar-actions {
    grid-area: actions;
    justify-self: end;
}

.dtool-history-anchor {
    position: relative;
    display: inline-flex;
}

.dtool-history-exists::after {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 7px;
    height: 7px;
    border: 2px solid var(--dtool-surface-elevated);
    border-radius: 50%;
    background: var(--dtool-accent);
    content: "";
}

.dtool-compact-nav,
.dtool-compact-menu {
    display: none;
}

.dtool-compact-nav {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--dtool-space-2);
    min-height: 2.75rem;
    padding: 0 var(--dtool-space-3);
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface);
}

.dtool-compact-categories {
    display: flex;
    min-width: 0;
    gap: var(--dtool-space-1);
    overflow-x: auto;
    scrollbar-width: none;
}

.dtool-compact-categories::-webkit-scrollbar {
    display: none;
}

.dtool-compact-category {
    width: auto;
    flex: 0 0 auto;
    min-height: 2rem;
    padding: 0 var(--dtool-space-3);
    border: 1px solid transparent;
    border-radius: 999px;
    background: transparent;
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-footnote);
    white-space: nowrap;
}

.dtool-compact-category:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-compact-category-current {
    border-color: color-mix(in srgb, var(--dtool-accent) 24%, transparent);
    background: var(--dtool-accent-soft);
    color: var(--dtool-accent);
    font-weight: 600;
}

.dtool-compact-tool-select {
    min-width: 10rem;
}

.dtool-feature-tabs {
    display: flex;
    min-height: 2.5rem;
    align-items: center;
    gap: var(--dtool-space-1);
    padding: 0 var(--dtool-space-4);
    overflow-x: auto;
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface);
    scrollbar-width: none;
}

.dtool-feature-tabs::-webkit-scrollbar {
    display: none;
}

.dtool-feature-tab {
    width: auto;
    flex: 0 0 auto;
    min-height: 2rem;
    padding: 0 var(--dtool-space-3);
    border: 1px solid transparent;
    border-radius: var(--dtool-radius-sm);
    background: transparent;
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-footnote);
    white-space: nowrap;
}

.dtool-feature-tab:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-feature-tab-current {
    border-color: var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
    color: var(--dtool-text-primary);
    font-weight: 600;
}

@media (max-width: 1100px) {
    .dtool-topbar {
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-areas:
            "identity actions"
            "search search";
        padding-top: var(--dtool-space-2);
        padding-bottom: var(--dtool-space-2);
    }

    .dtool-compact-menu {
        display: inline-flex;
    }

    .dtool-compact-nav {
        display: grid;
    }
}

@media (max-width: 640px) {
    .dtool-topbar {
        gap: var(--dtool-space-2);
        padding-right: var(--dtool-space-2);
        padding-left: var(--dtool-space-2);
    }

    .dtool-action-secondary,
    .dtool-breadcrumb-category,
    .dtool-breadcrumb-separator {
        display: none;
    }

    .dtool-compact-nav {
        padding-right: var(--dtool-space-2);
        padding-left: var(--dtool-space-2);
    }

    .dtool-compact-tool-select {
        display: none;
    }

    .dtool-compact-category {
        min-height: var(--dtool-touch-target);
    }

    .dtool-feature-tabs {
        padding-right: var(--dtool-space-2);
        padding-left: var(--dtool-space-2);
    }
}
</style>
