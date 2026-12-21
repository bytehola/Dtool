<template>
    <div class="dtool-bottom">
        <div class="dtool-bottom-left">
            <Notice />
        </div>
        <Align class="dtool-bottom-right" :gap="'large'">
            <Icon interactive hover :size="16" name="clear" @click="event.dispatch('content_clear')" :tooltip="$t('main_content_clear')"/>
            <span style="display: inline-flex;" :class="!storeSetting.items.history_icon_badge_hidden && historyExist ? `dtool-bottom-exist-history` : ''">
                <Icon :size="16" interactive hover name="history" @click="openHistory = !openHistory" :tooltip="`${$t(`tool_${storeOperate.items.tool}`) } -${ $t('main_history')}`"/>
            </span>
            <Icon interactive hover :size="16" name="setting" @click="event.dispatch('open_setting')" :tooltip="$t('main_ui_setting')"/>
            <Icon
                :size="16"
                v-if="platform.isChromium() || platform.isFirefox() || platform.isWeb()"
                interactive hover
                name="full"
                :tooltip="$t('main_ui_open_full')"
                @click="openUrl()"
            />
            <Icon v-if="platform.isDesktop()" :size="16" interactive hover name="devtools" :tooltip="$t('main_ui_open_devtools')" @click="platform.runtime.call('toggleDevTools')"/>
        </Align>
    </div>
    <ExtendPage v-model="openHistory">
        <History/>
    </ExtendPage>
</template>

<script setup lang="ts">
import useOperate from "@/store/operate";
import useSetting from "@/store/setting";
import History from "../../History.vue"
import platform from "@/helper/platform"
import Notice from "../../Notice.vue"
import {openUrl} from "@/helper/helper"
import getHistoryInstance from "@/helper/history";
import {onMounted, onUnmounted} from "vue";
import event from "@/event";

const storeOperate = useOperate()
const storeSetting = useSetting()

const openHistory = $ref(false)
let historyExist = $ref(false);

const updateHistoryExist = () => {
    historyExist = getHistoryInstance(storeOperate.items.tool, storeOperate.items.feature).length() > 0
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
.dtool-bottom {
    height: 28px;
    box-sizing: border-box;
    padding: 0 10px 0 5px;
    display: grid;
    column-gap: 5px;
    grid-template-columns: minmax(0px, 1fr) auto;
    align-items: center;
    border-top: 1px var(--dtool-border-color) solid;
    background-color: var(--dtool-block-title-bg-color);
    overflow: hidden;
}

.dtool-bottom-exist-history {
    position: relative;
}

.dtool-bottom-right :deep(.dtool-icon-control svg) {
    width: var(--font-size);
    height: var(--font-size);
}

.dtool-bottom-middle{
    display: inline-flex;
    justify-content: center;
    align-items: center;
}
.dtool-bottom-exist-history::after {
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
    .dtool-bottom {
        height: 32px;
        padding: 0 8px;
    }
}
@media (max-width: 480px) {
    .dtool-bottom {
        height: 30px;
        padding: 0 4px;
    }
}
</style>
