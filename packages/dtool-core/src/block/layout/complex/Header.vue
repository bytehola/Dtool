<template>
    <div class="dtool-header-shell">
        <header class="dtool-topbar">
            <div class="dtool-brand">
                <img :src="brandLogo" alt="" class="dtool-brand-logo"/>
                <span class="dtool-brand-copy">
                    <strong>Dtool</strong>
                    <small>{{ categoryLabel }} / {{ toolLabel }}</small>
                </span>
                <AiBadge v-if="toolSupportsAi(storeOperate.items.tool)" variant="inline"/>
            </div>

            <div class="dtool-topbar-search" role="search">
                <Search width="100%"/>
            </div>

            <Align class="dtool-topbar-actions" :gap="'small'">
                <Icon interactive hover name="common" :size="18" :tooltip="$t('main_tools_lists')" @click="openTools = !openTools"/>
                <Icon interactive hover name="clear" :size="18" :tooltip="$t('main_content_clear')" @click="event.dispatch('content_clear')"/>
                <span class="dtool-history-anchor" :class="!storeSetting.items.history_icon_badge_hidden && historyExist ? 'dtool-history-exists' : ''">
                    <Icon interactive hover name="history" :size="18" @click="openHistory = !openHistory" :tooltip="`${$t(`tool_${storeOperate.items.tool}`)} - ${$t('main_history')}`"/>
                </span>
                <Icon interactive hover name="setting" :size="18" @click="event.dispatch('open_setting')" :tooltip="$t('main_ui_setting')"/>
                <Icon class="dtool-action-secondary" interactive hover name="github" :size="18" tooltip="GitHub" @click="openProject"/>
                <Icon
                    v-if="platform.isChromium() || platform.isFirefox() || platform.isWeb()"
                    class="dtool-action-secondary"
                    interactive
                    hover
                    name="full"
                    :size="18"
                    :tooltip="$t('main_ui_open_full')"
                    @click="openUrl()"
                />
                <Icon
                    v-if="platform.isDesktop()"
                    class="dtool-action-secondary"
                    interactive
                    hover
                    name="devtools"
                    :size="18"
                    :tooltip="$t('main_ui_open_devtools')"
                    @click="platform.runtime.call('toggleDevTools')"
                />
            </Align>
        </header>

        <TopNavigation/>

        <ExtendPage v-model="openHistory">
            <History/>
        </ExtendPage>
        <ExtendPage v-model="openTools">
            <Tools/>
        </ExtendPage>
    </div>
</template>

<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref} from "vue"
import useOperate from "@/store/operate"
import useSetting from "@/store/setting"
import {toolExists} from "@/config"
import Search from "../../Search.vue"
import Tools from "../../Tools.vue"
import History from "../../History.vue"
import platform from "@/helper/platform"
import {openUrl} from "@/helper/helper"
import getHistoryInstance from "@/helper/history"
import event from "@/event"
import AiBadge from "@/components/AiBadge.vue"
import {toolSupportsAi} from "@/helper/ai"
import TopNavigation from "@/block/layout/TopNavigation.vue"

const storeOperate = useOperate()
const storeSetting = useSetting()
const openTools = ref(false)
const openHistory = ref(false)
const historyExist = ref(false)
const brandLogo = new URL("icon/bracket-gate.svg", document.baseURI).href

const categoryLabel = computed(() => $t(`main_category_${storeOperate.items.category || "common"}`))
const toolLabel = computed(() => toolExists(storeOperate.items.tool) ? $t(`tool_${storeOperate.items.tool}`) : storeOperate.items.tool)

const openProject = () => openUrl("https://github.com/bytehola/Dtool")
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
.dtool-header-shell {
    position: relative;
    z-index: 20;
    min-width: 0;
    background: var(--dtool-surface);
}

.dtool-topbar {
    display: grid;
    min-height: var(--dtool-topbar-height);
    grid-template-columns: minmax(13rem, 1fr) minmax(15rem, 30rem) auto;
    grid-template-areas: "brand search actions";
    align-items: center;
    gap: var(--dtool-space-3);
    padding: var(--dtool-space-2) var(--dtool-space-4);
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-elevated);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.dtool-brand {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: var(--dtool-space-2);
    grid-area: brand;
}

.dtool-brand-logo {
    width: 2.25rem;
    height: 2.25rem;
    flex: none;
    border-radius: 0.6rem;
    box-shadow: 0 4px 14px color-mix(in srgb, var(--dtool-accent) 20%, transparent);
}

.dtool-brand-copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
}

.dtool-brand-copy strong {
    color: var(--dtool-text-primary);
    font-size: var(--dtool-font-callout);
    letter-spacing: -0.01em;
    white-space: nowrap;
}

.dtool-brand-copy small {
    overflow: hidden;
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-caption);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.dtool-topbar-search {
    min-width: 0;
    grid-area: search;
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

@media (max-width: 900px) {
    .dtool-topbar {
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-areas:
            "brand actions"
            "search search";
    }
}

@media (max-width: 640px) {
    .dtool-topbar {
        gap: var(--dtool-space-2);
        padding: var(--dtool-space-2);
    }

    .dtool-brand-logo {
        width: 2rem;
        height: 2rem;
    }

    .dtool-topbar-actions :deep(.dtool-action-secondary) {
        display: none;
    }

    .dtool-brand-copy small {
        display: none;
    }

    .dtool-topbar-actions {
        gap: 0;
    }
}

@media (max-width: 480px) {
    .dtool-brand :deep(.dtool-ai-badge) {
        display: none;
    }
}
</style>
