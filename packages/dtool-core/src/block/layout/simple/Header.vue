<template>
    <header class="dtool-simple-topbar">
        <div class="dtool-simple-identity">
            <Github/>
            <strong class="dtool-simple-tool-name">{{ $t(`tool_${storeOperate.items.tool}`) }}</strong>
            <AiBadge v-if="toolSupportsAi(storeOperate.items.tool)" variant="inline"/>
        </div>

        <div v-if="features.length > 1" class="dtool-simple-features" role="tablist" :aria-label="$t(`tool_${storeOperate.items.tool}`)">
            <button
                v-for="feature in features"
                :key="`${storeOperate.items.tool}-${feature.name}`"
                type="button"
                role="tab"
                class="dtool-simple-feature"
                :class="storeOperate.items.feature === feature.name ? 'dtool-simple-feature-current' : ''"
                :aria-selected="storeOperate.items.feature === feature.name"
                @click="selectFeature(feature)"
            >
                {{ $t(`tool_${storeOperate.items.tool}_${feature.name}`) }}
            </button>
        </div>
        <Notice v-else class="dtool-simple-notice" center/>

        <div class="dtool-simple-search"><Search width="100%"/></div>

        <Align class="dtool-simple-actions" :gap="'small'">
            <Icon interactive hover name="common" :size="18" :tooltip="$t('main_tools_lists')" @click="openTools = !openTools"/>
            <Icon interactive hover name="clear" :size="18" :tooltip="$t('main_content_clear')" @click="event.dispatch('content_clear')"/>
            <span class="dtool-history-anchor" :class="!storeSetting.items.history_icon_badge_hidden && historyExist ? 'dtool-history-exists' : ''">
                <Icon interactive hover name="history" :size="18" @click="openHistory = !openHistory" :tooltip="`${$t(`tool_${storeOperate.items.tool}`)} - ${$t('main_history')}`"/>
            </span>
            <Icon interactive hover name="setting" :size="18" :tooltip="$t('main_ui_setting')" @click="event.dispatch('open_setting')"/>
            <Icon interactive class="dtool-action-secondary" v-if="platform.isChromium() || platform.isFirefox() || platform.isWeb()" hover name="full" :size="18" :tooltip="$t('main_ui_open_full')" @click="openUrl()"/>
            <Icon interactive class="dtool-action-secondary" v-if="platform.isDesktop()" hover name="devtools" :size="18" :tooltip="$t('main_ui_open_devtools')" @click="platform.runtime.call('toggleDevTools')"/>
        </Align>
    </header>
    <ExtendPage v-model="openHistory">
        <History/>
    </ExtendPage>
    <ExtendPage v-model="openTools">
        <Tools/>
    </ExtendPage>
</template>

<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref} from "vue"
import useOperate from "@/store/operate"
import useSetting from "@/store/setting"
import {getTool, toolExists, FeatureInterface} from "@/config"
import Search from "../../Search.vue"
import Github from "../../Github.vue"
import History from "../../History.vue"
import Notice from "../../Notice.vue"
import Tools from "../../Tools.vue"
import AiBadge from "@/components/AiBadge.vue"
import {toolSupportsAi} from "@/helper/ai"
import {openUrl} from "@/helper/helper"
import getHistoryInstance from "@/helper/history"
import event from "@/event"
import platform from "@/helper/platform"

const storeOperate = useOperate()
const storeSetting = useSetting()
const openHistory = ref(false)
const openTools = ref(false)
const historyExist = ref(false)

const features = computed(() => {
    return toolExists(storeOperate.items.tool) && !getTool(storeOperate.items.tool).isSimple()
        ? getTool(storeOperate.items.tool).features
        : []
})

const selectFeature = (feature: FeatureInterface) => {
    storeOperate.redirectTool(storeOperate.items.tool, feature.name, storeOperate.items.category)
}

const updateHistoryExist = () => {
    historyExist.value = getHistoryInstance(storeOperate.items.tool, storeOperate.items.feature).length() > 0
}

onMounted(() => {
    updateHistoryExist()
    event.addListener(["tool_change", "history_change"], updateHistoryExist)
})

onUnmounted(() => {
    event.removeListener(["tool_change", "history_change"], updateHistoryExist)
})
</script>

<style scoped>
.dtool-simple-topbar {
    display: grid;
    min-height: var(--dtool-topbar-height);
    grid-template-columns: auto minmax(0, 1fr) minmax(12rem, 22rem) auto;
    grid-template-areas: "identity features search actions";
    align-items: center;
    gap: var(--dtool-space-3);
    padding: 0 var(--dtool-space-3);
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-elevated);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.dtool-simple-identity,
.dtool-simple-actions,
.dtool-simple-features,
.dtool-simple-notice,
.dtool-simple-search {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: var(--dtool-space-2);
}

.dtool-simple-identity :deep(.dtool-github-star) {
    display: none;
}

.dtool-simple-identity { grid-area: identity; }
.dtool-simple-features,
.dtool-simple-notice { grid-area: features; }
.dtool-simple-search { grid-area: search; width: 100%; }

.dtool-simple-tool-name {
    overflow: hidden;
    font-size: var(--dtool-font-callout);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.dtool-simple-features {
    justify-content: center;
    overflow-x: auto;
    scrollbar-width: none;
}

.dtool-simple-features::-webkit-scrollbar {
    display: none;
}

.dtool-simple-feature {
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

.dtool-simple-feature:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-simple-feature-current {
    border-color: var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
    color: var(--dtool-text-primary);
    font-weight: 600;
}

.dtool-simple-actions {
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

@media (max-width: 900px) {
    .dtool-simple-topbar {
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-areas:
            "identity actions"
            "search search"
            "features features";
        padding-top: var(--dtool-space-2);
        padding-bottom: var(--dtool-space-2);
    }

    .dtool-simple-identity { grid-area: identity; }
    .dtool-simple-features,
    .dtool-simple-notice { grid-area: features; justify-content: flex-start; }
    .dtool-simple-actions { grid-area: actions; }
}

@media (max-width: 640px) {
    .dtool-simple-topbar {
        gap: var(--dtool-space-2);
        padding-right: var(--dtool-space-2);
        padding-left: var(--dtool-space-2);
    }

    .dtool-simple-identity :deep(.dtool-github) {
        display: none;
    }

    .dtool-simple-actions > :deep(.dtool-action-secondary) {
        display: none;
    }

    .dtool-simple-actions {
        gap: 0;
    }

    .dtool-simple-notice {
        display: none;
    }

    .dtool-simple-feature {
        min-height: var(--dtool-touch-target);
    }
}
</style>
