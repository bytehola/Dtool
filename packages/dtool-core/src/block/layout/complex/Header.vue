<template>
    <div class="dtool-header">
        <div class="dtool-header-top">
            <Github />
            <div ref="categoryContainer" class="dtool-header-top-left" @wheel="scrollCategoryList">
                <div
                    v-for="name in allCategories"
                    class="dtool-header-category"
                    :class="selectedCategory === name ? `dtool-header-category-current` : ``"
                    :key="name"
                    @click="selectCategory(name)"
                >
                    {{ $t(`main_category_${name}`) }}
                </div>
            </div>
            <div class="dtool-header-top-right">
                <Align>
                    <Search/>
                    <Icon :size="18" interactive hover @click="openTools = !openTools" name="common" :tooltip="$t(`main_tools_lists`)"/>
                </Align>
            </div>
        </div>
        <div ref="toolContainer" class="dtool-header-middle" @wheel="scrollToolList">
            <div
                v-for="name in categoryTools"
                class="dtool-header-tool"
                :class="storeOperate.items.tool === name ? `dtool-header-tool-current` : ``"
                :key="name"
                @click="selectTool(name)"
            >
                <Icon v-if="storeOperate.items.tool === name" :size="14" color="var(--primary)" name="checked"/>
                <Icon v-else :size="14" color="var(--dtool-border-color)" name="unchecked"/>
                <span class="dtool-header-tool-label">
                    <span>{{ $t(`tool_${name}`) }}</span>
                    <AiBadge v-if="toolSupportsAi(name)" variant="inline" />
                </span>
            </div>
        </div>
        <div class="dtool-header-bottom" v-if="features.length > 1">
            <div
                v-for="feature in features"
                class="dtool-header-feature"
                :class="storeOperate.items.feature === feature.name ? `dtool-header-feature-current` : ``"
                :key="`${storeOperate.items.tool}-${feature.name}`"
                @click="selectFeature(feature)"
            >
                <span>{{ $t(`tool_${storeOperate.items.tool}_${feature.name}`) }}</span>
                <AiBadge v-if="featureSupportsAi(storeOperate.items.tool, feature.name)" variant="inline" />
            </div>
        </div>
    </div>
    <ExtendPage v-model="openTools">
        <Tools/>
    </ExtendPage>
</template>

<script setup lang="ts">
import useOperate from "@/store/operate";
import useSetting from "@/store/setting";
import {getTool, toolExists, FeatureInterface, categories, getCategory, categoryExists} from "@/config";
import Search from "../../Search.vue";
import Tools from "../../Tools.vue";
import {nextTick, watch} from "vue";
import Github from "../../Github.vue";
import AiBadge from "@/components/AiBadge.vue";
import {featureSupportsAi, toolSupportsAi} from "@/helper/ai";

const storeOperate = useOperate()
const storeSetting = useSetting()
let categoryContainer = $ref<HTMLElement | null>(null)
let toolContainer = $ref<HTMLElement | null>(null)

const openTools = $ref(false);
let selectedCategory = $ref(storeOperate.items.category || "common")

const allCategories = ['common', ...categories.map(({name}) => name)]
const categoryTools = $computed(() => {
    if (categoryExists(selectedCategory)) {
        return getCategory(selectedCategory).tools.map(({name}) => name)
    }
    // 智能常用：置顶工具优先，按使用频率自动补充
    return storeOperate.getSmartCommon(storeSetting.items.common)
})

const scrollHorizontal = (event: WheelEvent, container: HTMLElement | null) => {
    if (!container) {
        return
    }
    const maxScroll = container.scrollWidth - container.clientWidth
    if (maxScroll <= 0) {
        return
    }
    event.preventDefault()
    container.scrollLeft = Math.max(0, Math.min(maxScroll, container.scrollLeft + event.deltaY))
}

const scrollCategoryList = (event: WheelEvent) => scrollHorizontal(event, categoryContainer)
const scrollToolList = (event: WheelEvent) => {
    if (toolContainer && toolContainer.scrollHeight > toolContainer.clientHeight) {
        return
    }
    scrollHorizontal(event, toolContainer)
}

const selectCategory = (name: string) => {
    selectedCategory = name
    let tool = ""
    if (categoryExists(name)) {
        tool = storeOperate.getCategoryLastTool(name)
    } else {
        const smartCommon = storeOperate.getSmartCommon(storeSetting.items.common)
        for (const feature of storeOperate.getRecently()) {
            if (smartCommon.includes(feature.tool.name)) {
                tool = feature.tool.name
                break;
            }
        }
    }
    selectTool(tool || categoryTools[0])
}

const selectTool = (name: string) => {
    storeOperate.redirectTool(name, storeOperate.getToolLastFeature(name), selectedCategory)
}

const features = $computed(() => {
    return toolExists(storeOperate.items.tool) && !getTool(storeOperate.items.tool).isSimple() ? getTool(storeOperate.items.tool).features : []
})

const selectFeature = (feature: FeatureInterface) => {
    storeOperate.redirectTool(storeOperate.items.tool, feature.name, storeOperate.items.category)
}
watch(() => {
    return {
        tool: storeOperate.items.tool,
        category: storeOperate.items.category,

    }
}, ({tool, category}) => {
    if (!categoryTools.includes(tool as any)) {
        selectedCategory = category
    }
})

watch(() => {
    return {
        selectedCategory,
        tool: storeOperate.items.tool,
    }
}, async () => {
    await nextTick()
    window.dispatchEvent(new Event('resize'));
}, {immediate: true})
</script>

<style scoped>
.dtool-header-top {
    padding: 0 10px;
    height: 33px;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: auto minmax(0px, 1fr) auto;
    border-bottom: solid 1px var(--dtool-border-color);
    background-color: var(--dtool-block-title-bg-color);
    overflow: hidden;
}

.dtool-header-top-left {
    display: inline-flex;
    align-items: center;
    padding-left: 5px;
    /* 分类标签超出时横向可滚动（uTools 等固定宽度环境需要） */
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
    flex-shrink: 1;
    min-width: 0;
}
.dtool-header-top-left::-webkit-scrollbar {
    display: none;
}

.dtool-header-top-right {
    display: inline-flex;
    align-items: center;
}

.dtool-header-category {
    font-size: var(--dtool-font-navigation);
    display: inline-flex;
    height: 100%;
    align-items: center;
    padding: 0 .5rem;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    gap: 5px;
    align-items: center;
}
[data-locale="en"] .dtool-header-category{
    padding: 0 .3rem;
}
.dtool-header-middle {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    line-height: 20px;
    padding: 10px 10px 5px;
}

.dtool-header-tool {
    cursor: pointer;
    font-size: var(--dtool-font-navigation);
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
}

.dtool-header-tool-label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

.dtool-header-category-current {
    color: var(--dtool-primary);
    border-bottom: 2px solid var(--dtool-primary);
}

.dtool-header-category:hover {
    background-color: var(--primary-focus);
}

.dtool-header-bottom {
    box-sizing: border-box;
    font-size: var(--dtool-font-navigation);
    padding: 0 10px;
    height: 26px;
    border-bottom: solid 1px var(--dtool-border-color);
    overflow: hidden;
    display: flex;
    justify-content: center;
}

.dtool-header-feature {
    display: inline-flex;
    height: 100%;
    align-items: center;
    justify-content: center;
    padding: 0 1rem;
    cursor: pointer;
    white-space: nowrap;
    gap: 5px;
    align-items: center;
}

.dtool-header-feature:hover {
    background-color: var(--primary-focus);
}

.dtool-header-feature-current {
    color: var(--dtool-primary);
    border-bottom: 2px solid var(--dtool-primary);
}

/* ===== 小屏适配（≤768px） ===== */
@media (max-width: 768px) {
    /* 顶部栏：增高以适应触摸 */
    .dtool-header-top {
        height: 42px;
        padding: 0 8px;
    }

    .dtool-header-category {
        padding: 0 0.6rem;
        font-size: var(--dtool-font-navigation);
        flex-shrink: 0;
    }

    /* 工具列表区域：限高 + 可滚动 */
    .dtool-header-middle {
        max-height: 80px;
        overflow-y: auto;
        padding: 8px 8px 4px;
        gap: 8px 6px;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .dtool-header-middle::-webkit-scrollbar {
        display: none;
    }

    .dtool-header-tool {
        font-size: var(--dtool-font-navigation);
        padding: 2px 0;
    }

    /* feature 标签栏：横向可滚动 */
    .dtool-header-bottom {
        height: 32px;
        overflow-x: auto;
        overflow-y: hidden;
        justify-content: flex-start;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .dtool-header-bottom::-webkit-scrollbar {
        display: none;
    }

    .dtool-header-feature {
        padding: 0 0.7rem;
        font-size: var(--dtool-font-navigation);
        flex-shrink: 0;
    }
}

/* ===== 极小屏（≤480px） ===== */
@media (max-width: 480px) {
    .dtool-header-top {
        height: 40px;
        padding: 0 4px;
    }

    .dtool-header-category {
        padding: 0 0.45rem;
        font-size: var(--dtool-font-navigation);
    }

    .dtool-header-middle {
        max-height: 68px;
        padding: 6px 6px 3px;
        gap: 6px 4px;
    }

    .dtool-header-tool {
        font-size: var(--dtool-font-navigation);
    }

    .dtool-header-feature {
        padding: 0 0.5rem;
        font-size: var(--dtool-font-navigation);
    }
}

</style>
