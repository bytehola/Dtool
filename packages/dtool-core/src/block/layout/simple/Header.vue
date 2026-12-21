<template>
    <div class="dtool-header">
        <Align>
            <Github/>
            <span>{{ $t(`tool_${storeOperate.items.tool}`) }}</span>
            <AiBadge v-if="toolSupportsAi(storeOperate.items.tool)" variant="inline" />
        </Align>
        <div class="dtool-header-middle" :class="features.length > 1 ? `dtool-header-middle-center` : ''">
            <template v-if="features.length < 1">
                <Notice center/>
            </template>
            <template v-else>
                <div
                    v-for="feature in features"
                    class="dtool-header-feature-item"
                    :class="storeOperate.items.feature === feature.name ? `dtool-header-feature-item-current` : ``"
                    :key="`${storeOperate.items.tool}-${feature.name}`"
                    @click="selectFeature(feature)"
                >
                    <span>{{ $t(`tool_${storeOperate.items.tool}_${feature.name}`) }}</span>
                    <AiBadge v-if="featureSupportsAi(storeOperate.items.tool, feature.name)" variant="inline" />
                </div>
            </template>
        </div>
        <Align :gap="'large'">
            <Search/>
            <Icon interactive hover @click="openTools = !openTools" name="common" :tooltip="$t(`main_tools_lists`)"/>
            <Icon interactive hover name="clear" @click="event.dispatch('content_clear')" :tooltip="$t('main_content_clear')"/>
            <span style="display: inline-flex;" :class="!storeSetting.items.history_icon_badge_hidden && historyExist ? `dtool-header-exist-history` : ''">
                <Icon interactive hover name="history" @click="openHistory = !openHistory" :tooltip="`${$t(`tool_${storeOperate.items.tool}`) } -${ $t('main_history')}`"/>
            </span>
            <Icon interactive hover name="setting" @click="event.dispatch('open_setting')" :tooltip="$t('main_ui_setting')"/>
            <Icon v-if="platform.isChromium() || platform.isFirefox() || platform.isWeb()" interactive hover name="full" :tooltip="$t('main_ui_open_full')" @click="openUrl()"/>
            <Icon v-if="platform.isDesktop()" interactive hover name="devtools" :tooltip="$t('main_ui_open_devtools')" @click="platform.runtime.call('toggleDevTools')"/>
        </Align>
    </div>
    <ExtendPage v-model="openHistory">
        <History/>
    </ExtendPage>
    <ExtendPage v-model="openTools">
        <Tools/>
    </ExtendPage>
</template>

<script setup lang="ts">
import useOperate from "@/store/operate";
import useSetting from "@/store/setting";
import {openUrl} from "@/helper/helper"
import {getTool, toolExists, FeatureInterface} from "@/config";
import Search from "../../Search.vue";
import Github from "../../Github.vue";
import getHistoryInstance from "@/helper/history";
import {onMounted, onUnmounted} from "vue";
import event from "@/event";
import History from "../../History.vue"
import platform from "@/helper/platform"
import Notice from "../../Notice.vue"
import Tools from "../../Tools.vue";
import AiBadge from "@/components/AiBadge.vue";
import {featureSupportsAi, toolSupportsAi} from "@/helper/ai";

const storeOperate = useOperate()
const storeSetting = useSetting()
let historyExist = $ref(false);
const openHistory = $ref(false)
const openTools = $ref(false);

const features = $computed(() => {
    return toolExists(storeOperate.items.tool) && !getTool(storeOperate.items.tool).isSimple() ? getTool(storeOperate.items.tool).features : []
})

const updateHistoryExist = () => {
    historyExist = getHistoryInstance(storeOperate.items.tool, storeOperate.items.feature).length() > 0
}

const selectFeature = (feature: FeatureInterface) => {
    storeOperate.redirectTool(storeOperate.items.tool, feature.name, storeOperate.items.category)
}
onMounted(() => {
    updateHistoryExist()
    event.addListener(['tool_change', 'history_change'], updateHistoryExist)
})
onUnmounted(() => {
    event.removeListener(['tool_change', 'history_change'], updateHistoryExist)
})
</script>

<style scoped>
.dtool-header {
    font-size: var(--dtool-font-navigation);
    padding: 0 10px;
    height: 33px;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: auto minmax(0px, 1fr) auto;
    border-bottom: solid 1px var(--dtool-border-color);
    background-color: var(--dtool-block-title-bg-color);
    overflow: hidden;
}

.dtool-header-middle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.dtool-header-feature-item {
    display: inline-flex;
    height: 100%;
    align-items: center;
    justify-content: center;
    padding: 0 1rem;
    cursor: pointer;
}

.dtool-header-feature-item-current {
    color: var(--dtool-primary);
    border-bottom: 2px solid var(--dtool-primary);
}

.dtool-header-feature-item:hover {
    background-color: var(--primary-focus);
}

.dtool-header-exist-history {
    position: relative;
}

.dtool-header-exist-history::after {
    position: absolute;
    content: "";
    background-color: #f56c6c;
    border-radius: 50%;
    height: 7px;
    width: 7px;
    padding: 0;
    right: -4px;
    top: -4px;
}

/* ===== 小屏适配 ===== */
@media (max-width: 768px) {
    .dtool-header {
        height: 42px;
        padding: 0 6px;
        font-size: var(--dtool-font-navigation);
    }

    /* feature 标签可横向滚动 */
    .dtool-header-middle {
        overflow-x: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .dtool-header-middle::-webkit-scrollbar {
        display: none;
    }

    .dtool-header-feature-item {
        padding: 0 0.6rem;
        white-space: nowrap;
        flex-shrink: 0;
    }
}
@media (max-width: 480px) {
    .dtool-header {
        height: 40px;
        padding: 0 4px;
        font-size: var(--dtool-font-navigation);
    }

    .dtool-header-feature-item {
        padding: 0 0.4rem;
        font-size: var(--dtool-font-navigation);
    }
}
</style>
