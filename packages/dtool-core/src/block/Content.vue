<template>
    <div class="dtool-content">
        <div class="dtool-main-tool">
            <Transition name="dtool-page-switch" mode="out-in">
                <router-view v-if="is"/>
            </Transition>
        </div>
    </div>
    <ExtendPage
        v-model="openSetting"
        width="720px"
        resizable
        resize-key="setting"
        :min-width="540"
        :max-width="1200"
    >
        <Setting/>
    </ExtendPage>
    <Modal :title="$t('main_ui_prompt')" v-model="pwaUpdate" width="500">
        <Align :horizontal="'center'" top="15" bottom="15">
            {{ $t(`main_new_version_found`) }}
        </Align>
        <template #footer>
            <Button type="primary" long @click="pwaUpdate = false;pwaUpdater?.()" :text="$t(`main_ui_reload`)"/>
        </template>
    </Modal>
</template>

<script setup lang="ts">
import {useRouter} from 'vue-router'
import {onMounted} from 'vue'
import {RouteMeta} from '@/types'
import {categoryExists, getTool} from '@/config'
import useOperate from '@/store/operate'
import event from "@/event";
import Setting from "@/block/Setting.vue"

const operate = useOperate()
const router = useRouter()
let pwaUpdate = $ref(false)
let pwaUpdater = $ref<(() => void) | null>(null)
let is = $ref(false)

onMounted(() => {
    window.dispatchEvent(new Event('resize'));
    // pwa 更新检测事件
    window.addEventListener('dtool_service_worker_update', (event: any) => {
        pwaUpdate = true
        pwaUpdater = event.detail.update
    })
})

// 打开设置页面
let openSetting = $ref(false)

event.addListener('open_setting', () => {
    openSetting = !openSetting
})

router.beforeResolve((to) => {
    is = false
    const meta = to.meta as RouteMeta
    if (meta.type === "tool") {
        const queryCategory = to.query.category?.toString() || ""
        const category = categoryExists(queryCategory) ? queryCategory : getTool(meta.tool).firstCategory().name
        if (!operate.access(meta.tool, meta.feature, category)) {
            is = true
            return false
        }
    }
})

router.afterEach(() => {
    is = true
})

</script>
<style>
.dtool-content {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: 5px;
    overflow: hidden;
}

.dtool-main-tool {
    width: 100%;
    height: 100%;
}

/* 页面切换过渡：消除 is=false→true 之间的空白闪烁 */
.dtool-page-switch-enter-active {
    transition: opacity 0.15s ease-out;
}
.dtool-page-switch-enter-from {
    opacity: 0;
}
</style>
