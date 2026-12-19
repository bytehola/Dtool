<template>
    <Teleport to="#dtool-append">
        <!-- 遮罩层 -->
        <Transition name="dtool-drawer-backdrop">
            <div class="dtool-drawer-backdrop" :style="backdropStyle" v-if="show" @click="close"></div>
        </Transition>
        <!-- 抽屉面板 -->
        <Transition name="dtool-drawer" @after-enter="focusDrawer">
            <div
                class="dtool-drawer"
                :class="{'dtool-drawer-resizable': props.resizable}"
                :style="drawerStyle"
                v-if="show"
                role="dialog"
                aria-modal="true"
                tabindex="-1"
                ref="drawerElement"
                @keydown="handleDrawerKeydown"
                v-bind="$attrs"
            >
                <div
                    v-if="props.resizable"
                    class="dtool-drawer-resize-handle"
                    @pointerdown="startResize"
                ></div>
                <div class="dtool-drawer-toolbar">
                    <span>{{ closeText }}</span>
                    <button type="button" class="dtool-drawer-close" :aria-label="$t('main_ui_close')" @click="close">
                        <Icon name="close" :size="18"/>
                    </button>
                </div>
                <div class="dtool-drawer-body">
                    <slot></slot>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
<script lang="ts">
import Event from "@/event";

export default {
    inheritAttrs: false,
};
</script>
<script setup lang="ts">
import {nextTick, onMounted, onUnmounted, ref, StyleValue, watch} from "vue";
import event, {componentResizeDispatch} from "@/event";

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    disableReplace: {
        type: Boolean,
        default: false
    },
    offset: {
        type: Number,
        default: 0
    },
    closeText:{
        type: String,
        default: 'Dtool'
    },
    width: {
        type: String,
        default: '500px'
    },
    resizable: {
        type: Boolean,
        default: false
    },
    resizeKey: {
        type: String,
        default: ''
    },
    minWidth: {
        type: Number,
        default: 420
    },
    maxWidth: {
        type: Number,
        default: 1200
    }
})

const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()
const drawerElement = ref<HTMLElement | null>(null)
const opener = ref<HTMLElement | null>(null)
let focusObserver: MutationObserver | null = null

const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
        Event.dispatch('extend_page_close')
    }
}

let show = $computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
})

const STORAGE_PREFIX = "dtool_extend_page_width_"

let drawerWidth = $ref(500)
let resizing = $ref(false)
let hasCustomWidth = $ref(false)
let dragStartX = $ref(0)
let dragStartWidth = $ref(0)
let prevBodyCursor = $ref("")
let prevBodyUserSelect = $ref("")

const parseWidth = (width: string): number => {
    const value = width.trim()
    if (value.endsWith("%")) {
        const percent = parseFloat(value)
        return Number.isFinite(percent) ? (window.innerWidth * percent / 100) : 500
    }
    const size = parseFloat(value)
    return Number.isFinite(size) ? size : 500
}

const getMaxDrawerWidth = () => {
    return Math.min(props.maxWidth, Math.floor(window.innerWidth * 0.9))
}

const clampDrawerWidth = (width: number) => {
    const maxWidth = Math.max(320, getMaxDrawerWidth())
    const minWidth = Math.min(props.minWidth, maxWidth)
    return Math.max(minWidth, Math.min(width, maxWidth))
}

const getSavedWidth = () => {
    if (!props.resizeKey) {
        return null
    }
    try {
        const width = localStorage.getItem(`${STORAGE_PREFIX}${props.resizeKey}`)
        if (!width) {
            return null
        }
        const value = parseFloat(width)
        return Number.isFinite(value) ? value : null
    } catch {
        return null
    }
}

const saveWidth = (width: number) => {
    if (!props.resizeKey) {
        return
    }
    try {
        localStorage.setItem(`${STORAGE_PREFIX}${props.resizeKey}`, String(Math.round(width)))
    } catch {
        // ignore storage failures
    }
}

const syncDrawerWidth = () => {
    const fallbackWidth = clampDrawerWidth(parseWidth(props.width))
    const savedWidth = getSavedWidth()
    if (savedWidth !== null) {
        drawerWidth = clampDrawerWidth(savedWidth)
        hasCustomWidth = true
        return
    }
    if (!hasCustomWidth) {
        drawerWidth = fallbackWidth
        return
    }
    drawerWidth = clampDrawerWidth(drawerWidth || fallbackWidth)
}

const backdropStyle = $computed(() => {
    const css: StyleValue = {
        "top": "0",
        "height": "100dvh",
    }
    return css
})

const drawerStyle = $computed(() => {
    const css: StyleValue = {
        "top": "0",
        "height": "100dvh",
        "width": props.resizable ? `${drawerWidth}px` : `min(${props.width}, 90vw)`,
    }
    return css
})

let opening = false;

watch(() => show, async (is) => {
    if (is && !props.disableReplace) {
        opening = true;
        event.dispatch('extend_page_close')
        opening = false
    }
    if (is) {
        opener.value = document.activeElement instanceof HTMLElement ? document.activeElement : null
        syncDrawerWidth()
        setTimeout(() => {
            componentResizeDispatch()
        }, 600)
    } else {
        focusObserver?.disconnect()
        focusObserver = null
        opener.value?.focus()
        opener.value = null
    }
}, {immediate: true})

watch(drawerElement, async element => {
    if (!show || !element) {
        return
    }
    await nextTick()
    focusDrawer()
}, {flush: "post"})

watch(() => props.width, () => {
    if (!props.resizable) {
        return
    }
    syncDrawerWidth()
})

const close = () => show = false

const focusableSelector = [
    "button:not([disabled])",
    "[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
].join(",")

const focusDrawer = () => {
    const first = drawerElement.value?.querySelector<HTMLElement>(".dtool-drawer-close")
        ?? drawerElement.value?.querySelector<HTMLElement>(focusableSelector)
    if (first) {
        first.focus()
        focusObserver?.disconnect()
        focusObserver = null
        return
    }
    if (drawerElement.value && focusObserver === null) {
        focusObserver = new MutationObserver(() => focusDrawer())
        focusObserver.observe(drawerElement.value, {childList: true, subtree: true})
    }
}

const handleDrawerKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
        event.preventDefault()
        close()
        return
    }
    if (event.key !== "Tab") {
        return
    }
    const focusable = [...(drawerElement.value?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])]
    if (focusable.length === 0) {
        event.preventDefault()
        return
    }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
    }
}

const closeExtendPageListener = () => {
    if (opening) {
        return
    }
    close()
}

const resize = () => {
    if (props.resizable) {
        drawerWidth = clampDrawerWidth(drawerWidth || parseWidth(props.width))
    }
}

const stopResize = () => {
    if (!resizing) {
        return
    }
    resizing = false
    window.removeEventListener("pointermove", handleResize)
    window.removeEventListener("pointerup", stopResize)
    window.removeEventListener("pointercancel", stopResize)
    document.body.style.cursor = prevBodyCursor
    document.body.style.userSelect = prevBodyUserSelect
    saveWidth(drawerWidth)
    componentResizeDispatch()
}

const handleResize = (event: PointerEvent) => {
    if (!resizing) {
        return
    }
    drawerWidth = clampDrawerWidth(dragStartWidth + (dragStartX - event.clientX))
    hasCustomWidth = true
    componentResizeDispatch()
}

const startResize = (event: PointerEvent) => {
    if (!props.resizable) {
        return
    }
    resizing = true
    dragStartX = event.clientX
    dragStartWidth = drawerWidth || clampDrawerWidth(parseWidth(props.width))
    prevBodyCursor = document.body.style.cursor
    prevBodyUserSelect = document.body.style.userSelect
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
    window.addEventListener("pointermove", handleResize)
    window.addEventListener("pointerup", stopResize)
    window.addEventListener("pointercancel", stopResize)
    event.preventDefault()
}

onMounted(() => {
    syncDrawerWidth()
    document.addEventListener('keydown', handleEscape)
    event.addListener('extend_page_close', closeExtendPageListener)
    event.addListener("window_height_resize", resize)
})
onUnmounted(() => {
    stopResize()
    focusObserver?.disconnect()
    document.removeEventListener('keydown', handleEscape)
    event.removeListener('extend_page_close', closeExtendPageListener)
    event.removeListener("window_height_resize", resize)
})
</script>

<style>
/* 遮罩层：与内容区域对齐（top/height 由 JS 动态设置） */
.dtool-drawer-backdrop {
    position: fixed;
    left: 0;
    width: 100%;
    background: var(--dtool-mask-color);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 998;
}

/* 抽屉面板 */
.dtool-drawer {
    position: fixed;
    box-sizing: border-box;
    right: 0;
    width: 500px;
    max-width: 100vw;
    background: var(--dtool-surface);
    border-left: 1px solid var(--dtool-border-subtle);
    overflow: hidden;
    z-index: 999;
    box-shadow: var(--dtool-shadow-float);
}

.dtool-drawer-resize-handle {
    position: absolute;
    top: 0;
    left: 0;
    width: 10px;
    height: 100%;
    cursor: col-resize;
    touch-action: none;
    z-index: 2;
}

.dtool-drawer-toolbar {
    position: relative;
    z-index: 3;
    display: flex;
    height: 3rem;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--dtool-space-2) 0 var(--dtool-space-4);
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-footnote);
}

.dtool-drawer-close {
    display: inline-flex;
    width: var(--dtool-icon-hit-size);
    height: var(--dtool-icon-hit-size);
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--dtool-radius-sm);
    background: transparent;
    color: var(--dtool-text-secondary);
}

.dtool-drawer-close:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-drawer-resize-handle::before {
    content: "";
    position: absolute;
    left: 4px;
    top: 0;
    width: 2px;
    height: 100%;
    background-color: transparent;
    transition: background-color 0.15s ease;
}

.dtool-drawer-resizable:hover .dtool-drawer-resize-handle::before,
.dtool-drawer-resize-handle:hover::before {
    background-color: var(--dtool-primary);
}

/* 内容区域 */
.dtool-drawer-body {
    width: 100%;
    height: calc(100% - 3rem);
    overflow-y: auto;
}

/* 遮罩层动画 */
.dtool-drawer-backdrop-enter-active, .dtool-drawer-backdrop-leave-active {
    transition: opacity 0.3s ease;
}
.dtool-drawer-backdrop-enter-from, .dtool-drawer-backdrop-leave-to {
    opacity: 0;
}

/* 抽屉面板动画：从右侧滑入 */
.dtool-drawer-enter-active, .dtool-drawer-leave-active {
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.dtool-drawer-enter-from, .dtool-drawer-leave-to {
    transform: translateX(100%);
}

@media (max-width: 640px) {
    .dtool-drawer {
        width: 100vw !important;
        border-left: 0;
    }

    .dtool-drawer-close {
        width: var(--dtool-touch-target);
        height: var(--dtool-touch-target);
    }
}
</style>
