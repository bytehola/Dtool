<template>
    <Teleport to="#dtool-append">
        <dialog
            class="dtool-modal"
            ref="container"
            :style="style"
            :aria-label="title || undefined"
            @cancel.prevent="show = false"
            @click="handleBackdropClick"
        >
            <Transition name="dtool-modal">
                <article :style="{width:sizeConvert(width)}" v-if="show" role="document">
                    <header v-if="props.title !== ''">
                        <h2 :id="titleId">{{ title }}</h2>
                        <Icon interactive hover name="close" :size="18" :aria-label="$t('main_ui_close')" @click="show = false"/>
                    </header>
                    <main>
                        <slot></slot>
                    </main>
                    <footer v-if="$slots.footer || footerType !== 'none'">
                        <slot name="footer">
                            <Align v-if="footerType === 'normal'">
                                <Button type="general" @click="show = false;emit('cancel')" :text="$t(`main_ui_cancel`)"/>
                                <Button :loading="loading" type="primary" @click="emit('ok')" :text="$t(`main_ui_ok`)"/>
                            </Align>
                            <Button :loading="loading" v-if="footerType === 'long'" type="primary" long @click="emit('ok')" :text="$t(`main_ui_ok`)"/>
                        </slot>
                    </footer>
                </article>
            </Transition>
        </dialog>
    </Teleport>
</template>

<script setup lang="ts">
import {computed, nextTick, onBeforeUnmount, onMounted, PropType, ref, StyleValue, watch} from "vue"
import {ModalFooterType} from "@/types"
import {sizeConvert} from "./util"
import {uuid} from "@/helper/util"

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: ""
    },
    width: {
        type: [Number, String],
        default: "60%"
    },
    padding: {
        type: String,
        default: "5px 10px"
    },
    footerType: {
        type: String as PropType<ModalFooterType>,
        default: "none"
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits<{
    (e: "update:modelValue", modelValue: boolean): void
    (e: "ok"): void
    (e: "cancel"): void
    (e: "close"): void
}>()

const container = ref<HTMLDialogElement | null>(null)
const opener = ref<HTMLElement | null>(null)
const titleId = `dtool-modal-title-${uuid()}`

const show = computed({
    get: () => props.modelValue,
    set: value => emit("update:modelValue", value)
})

const style = computed<StyleValue>(() => ({
    "--dtool-modal-margin": props.padding,
}))

const focusableSelector = [
    "button:not([disabled])",
    "[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
].join(",")

const focusFirst = () => {
    const focusable = container.value?.querySelectorAll<HTMLElement>(focusableSelector)
    focusable?.[0]?.focus()
}

const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
        event.preventDefault()
        show.value = false
        return
    }
    if (event.key !== "Tab") {
        return
    }

    const focusable = [...(container.value?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])]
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

const open = async () => {
    if (!container.value) {
        return
    }
    opener.value = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!container.value.open) {
        container.value.showModal()
    }
    container.value.addEventListener("keydown", handleKeydown)
    await nextTick()
    focusFirst()
}

const close = () => {
    if (!container.value?.open) {
        return
    }
    container.value.removeEventListener("keydown", handleKeydown)
    container.value.close()
    opener.value?.focus()
    opener.value = null
    emit("close")
}

const update = () => {
    if (show.value) {
        void open()
    } else {
        close()
    }
}

const handleBackdropClick = (event: MouseEvent) => {
    if (event.target === container.value) {
        show.value = false
    }
}

watch(show, update)
onMounted(update)
onBeforeUnmount(close)
</script>

<style>
.dtool-modal {
    --dtool-modal-margin: 1rem;
}

dialog.dtool-modal {
    max-width: calc(100vw - 2rem);
    max-height: calc(100dvh - 2rem);
    padding: 0;
    border: 0;
    background: transparent;
    overflow: visible;
}

dialog.dtool-modal::backdrop {
    background: var(--dtool-mask-color);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
}

.dtool-modal article {
    display: flex;
    max-width: 100%;
    max-height: calc(100dvh - 2rem);
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--dtool-border-subtle);
    border-radius: var(--dtool-radius-panel);
    background: var(--dtool-surface);
    box-shadow: var(--dtool-shadow-float);
}

.dtool-modal header {
    display: flex;
    width: 100%;
    min-height: 3.5rem;
    align-items: center;
    justify-content: space-between;
    gap: var(--dtool-space-3);
    padding: var(--dtool-space-2) var(--dtool-space-3) var(--dtool-space-2) var(--dtool-space-4);
    border-bottom: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
}

.dtool-modal header h2 {
    margin: 0;
    color: var(--dtool-text-primary);
    font-size: var(--dtool-font-title);
    font-weight: 600;
    letter-spacing: -0.01em;
}

.dtool-modal main {
    min-height: 0;
    margin: var(--dtool-modal-margin);
    overflow: auto;
}

.dtool-modal footer {
    padding: var(--dtool-space-3) var(--dtool-space-4);
    border-top: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface);
}

.dtool-modal-enter-active,
.dtool-modal-leave-active {
    transition: opacity var(--dtool-duration-base) var(--dtool-ease-standard),
        transform var(--dtool-duration-base) var(--dtool-ease-standard);
}

.dtool-modal-enter-from,
.dtool-modal-leave-to {
    opacity: 0;
    transform: translateY(8px) scale(0.985);
}

@media (max-width: 640px) {
    dialog.dtool-modal {
        max-width: calc(100vw - 1rem);
        max-height: calc(100dvh - 1rem);
    }

    .dtool-modal article {
        width: 100% !important;
        max-height: calc(100dvh - 1rem);
    }
}
</style>
