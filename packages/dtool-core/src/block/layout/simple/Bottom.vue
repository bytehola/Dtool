<template>
    <div class="dtool-bottom">
        <span style="font-size: var(--dtool-font-caption);font-weight: bold;cursor: pointer;" @click="openTools = !openTools">{{ $t(`main_category_common`) }}:</span>
        <div ref="toolContainer" class="dtool-bottom-tools" @wheel="scrollToolList">
            <div
                v-for="tool in tools"
                class="dtool-bottom-tools-item"
                :class="storeOperate.items.tool === tool.name ? `dtool-bottom-tools-item-current` : ``"
                @click="redirectTool(tool.name)"
            >
                <span>{{ $t(`tool_${tool.name}`) }}</span>
                <AiBadge v-if="toolSupportsAi(tool.name)" variant="inline" />
            </div>
        </div>
    </div>
    <ExtendPage v-model="openTools">
        <Tools/>
    </ExtendPage>
</template>

<script setup lang="ts">
import useSetting from "@/store/setting";
import Tools from "../../Tools.vue";
import {getTool} from "@/config";
import useOperate from "@/store/operate";
import AiBadge from "@/components/AiBadge.vue";
import {toolSupportsAi} from "@/helper/ai";

const storeSetting = useSetting()
const storeOperate = useOperate()
let toolContainer = $ref<HTMLElement | null>(null)
const openTools = $ref(false);

const tools = $computed(() => {
    return storeOperate.getSmartCommon(storeSetting.items.common).map(name => {
        return getTool(name)
    })
})

const redirectTool = (tool: string) => storeOperate.redirectTool(tool)

const scrollToolList = (event: WheelEvent) => {
    if (!toolContainer) {
        return
    }
    const maxScroll = toolContainer.scrollWidth - toolContainer.clientWidth
    if (maxScroll <= 0) {
        return
    }
    event.preventDefault()
    toolContainer.scrollLeft = Math.max(0, Math.min(maxScroll, toolContainer.scrollLeft + event.deltaY))
}
</script>

<style scoped>
.dtool-bottom {
    height: 28px;
    box-sizing: border-box;
    padding: 0 10px 0 5px;
    display: grid;
    column-gap: 5px;
    grid-template-columns: auto minmax(0px, 1fr);
    align-items: center;
    border-top: 1px var(--dtool-border-color) solid;
    background-color: var(--dtool-block-title-bg-color);
    overflow: hidden;
}

.dtool-bottom-tools {
    height: 28px;
    overflow-x: auto;
    white-space: nowrap;
    scrollbar-width: none;
}

.dtool-bottom-tools::-webkit-scrollbar {
    display: none;
}

.dtool-bottom-tools-item {
    line-height: 28px;
    height: 28px;
    font-size: var(--dtool-font-caption);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0 4px;
    cursor: pointer;
    border-left: 1px var(--dtool-border-color) solid;
    user-select: none;
}

.dtool-bottom-tools-item:first-child {
    border-left: none;
}
.dtool-bottom-tools-item-current{
    color: var(--dtool-primary);
}
.dtool-bottom-tools-item:hover {
    color: var(--dtool-primary);
}

/* ===== 小屏适配 ===== */
@media (max-width: 768px) {
    .dtool-bottom {
        height: 32px;
        padding: 0 6px;
    }
    .dtool-bottom-tools {
        height: 32px;
        overflow-x: auto;
        white-space: nowrap;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .dtool-bottom-tools::-webkit-scrollbar {
        display: none;
    }
    .dtool-bottom-tools-item {
        line-height: 32px;
        height: 32px;
    }
}
@media (max-width: 480px) {
    .dtool-bottom {
        height: 30px;
        padding: 0 4px;
    }
    .dtool-bottom-tools {
        height: 30px;
    }
    .dtool-bottom-tools-item {
        line-height: 30px;
        height: 30px;
        font-size: var(--dtool-font-caption);
        padding: 0 3px;
    }
}
</style>
