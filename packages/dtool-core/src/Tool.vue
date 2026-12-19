<template>
    <Suspense>
        <div class="dtool-global" :data-layout="storeSetting.items.layout">
            <a class="dtool-skip-link" href="#dtool-main">{{ $t("main_skip_to_content") }}</a>
            <template v-if="storeSetting.items.layout === 'simple'">
                <SimpleHeader/>
                <Content/>
                <SimpleBottom/>
            </template>
            <template v-else>
                <ComplexSidebar/>
                <div class="dtool-workspace">
                    <ComplexHeader/>
                    <Content/>
                    <ComplexBottom/>
                </div>
            </template>
        </div>
    </Suspense>
</template>

<script setup lang="ts">
import Content from "@/block/Content.vue"
import Message from "@/helper/message"
import {getErrorMessage} from "@/helper/error"
import SimpleHeader from "@/block/layout/simple/Header.vue"
import SimpleBottom from "@/block/layout/simple/Bottom.vue"
import ComplexSidebar from "@/block/layout/complex/Sidebar.vue"
import ComplexHeader from "@/block/layout/complex/Header.vue"
import ComplexBottom from "@/block/layout/complex/Bottom.vue"
import useSetting, {useTheme} from "@/store/setting"
import {nextTick, onErrorCaptured, onMounted, watch} from "vue"
import platform from "@/helper/platform"
import storage from "@/helper/storage"
import {useRouter} from "vue-router"

const storeSetting = useSetting()
const router = useRouter()
useTheme()

watch(
    () => storeSetting.items.layout,
    async () => {
        await nextTick()
        window.dispatchEvent(new Event("resize"))
    },
)

const globalErrorMessage = (error: unknown) => {
    console.log("error:", error)
    const message = getErrorMessage(error, $t("main_unknown_error"))
    Message.closeAll()
    if (message.includes("\n")) {
        Message.error(message, {duration: 0})
    } else {
        Message.error(message, {duration: 5000})
    }
}

window.addEventListener("unhandledrejection", event => {
    event.preventDefault()
    globalErrorMessage(event.reason)
})

window.addEventListener("error", event => {
    if (!(event instanceof ErrorEvent)) {
        return
    }
    event.preventDefault()
    globalErrorMessage(event.error ?? event.message)
})

onErrorCaptured(err => {
    globalErrorMessage(err)
    return false
})

onMounted(() => {
    platform.runtime.initialize(storage, router)
})
</script>

<style>
.dtool-global {
    display: grid;
    width: 100%;
    height: 100dvh;
    min-height: 0;
    color: var(--dtool-text-primary);
    background: var(--dtool-app-background);
}

.dtool-global[data-layout="simple"] {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
}

.dtool-global[data-layout="complex"] {
    grid-template-columns: var(--dtool-sidebar-width) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
}

.dtool-workspace {
    display: grid;
    min-width: 0;
    min-height: 0;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
    overflow: hidden;
}

@media (max-width: 1100px) {
    .dtool-global[data-layout="complex"] {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
