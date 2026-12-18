<template>
    <div :style="style" class="dtool-message" ref="container">
        <Transition name="dtool-message">
            <div class="dtool-message-block" v-if="show" :class="`dtool-message-${type}`">
                <Icon :name="type" style="margin-right: 5px"/>
                <div class="dtool-message-content">
                    <template v-if="!info.includes(`\n`)">
                        {{ info }}
                    </template>
                    <pre v-else><code>{{ info }}</code></pre>
                </div>
            </div>
        </Transition>
    </div>
</template>
<script setup lang="ts">
// 消息提示
import {PropType, StyleValue, onMounted, onUnmounted} from "vue";
import {MessageType} from '@/types'
import Icon from './ui/Icon.vue'
import {sizeConvert} from './util'

const props = defineProps({
    type: {
        type: String as PropType<MessageType>,
        default: 'info'
    },
    info: {
        type: String,
        default: ""
    },
    offset: {
        type: Number,
        default: 0
    },
    close: {
        type: Function,
        default() {
        }
    }
})

const container = $ref<HTMLDialogElement | null>(null)

let show = $ref(false)

const open = () => {
    show = true
}

const exposeClose = () => {
    show = false
}

const style = $computed(() => {
    const css: StyleValue = {
        "--position-top": sizeConvert(props.offset)
    }
    return css
})

const clickClose = (event: MouseEvent) => {
    if (!container?.contains(event.target as any)) {
        props.close()
    }
}

onMounted(() => {
    setTimeout(() => document.addEventListener('click', clickClose), 100)
})

onUnmounted(() => {
    document.removeEventListener('click', clickClose);
})

defineExpose({open, exposeClose});
</script>
<style>

.dtool-message {
    --position-top: 150px;
    position: fixed;
    top: var(--position-top);
    left: 50%;
    transform: translateX(-50%);
    z-index: 10000;
}

.dtool-message-block {
    display: flex;
    gap: 5px;
    align-items: center;
    width: fit-content;
    max-width: calc(100vw - 3rem);
    font-size: .875rem;
    line-height: 1rem;
    color: var(--dtool-message-color);
    background-color: var(--dtool-message-background-color);
    border: 1px solid var(--dtool-message-border-color);
    border-radius: var(--border-radius);
    padding: .85rem 1.2rem;
}

.dtool-message-block .dtool-message-content {
    max-height: calc(100vh - 6rem);
    line-height: 24px;
    overflow-y: auto;
}

.dtool-message pre, .dtool-message pre > code {
    color: currentColor;
    background-color: transparent;
}

.dtool-message-success {
    --dtool-message-color: var(--dtool-primary);
    --dtool-message-border-color: #e1f3d8;
    --dtool-message-background-color: #edfcf7;
}

[data-theme="dark"] .dtool-message-success {
    --dtool-message-border-color: #25371c;
    --dtool-message-background-color: #002421;
}

.dtool-message-error {
    --dtool-message-color: #f56c6c;
    --dtool-message-border-color: #fde2e2;
    --dtool-message-background-color: #fef0f0;
}

[data-theme="dark"] .dtool-message-error {
    --dtool-message-border-color: #412626;
    --dtool-message-background-color: #2b1d1d;
}

.dtool-message-info {
    --dtool-message-color: #909399;
    --dtool-message-border-color: #e9e9eb;
    --dtool-message-background-color: #f4f4f5;
}

[data-theme="dark"] .dtool-message-info {
    --dtool-message-color: #909399;
    --dtool-message-border-color: #2d2d2f;
    --dtool-message-background-color: #202121;
}

.dtool-message-enter-active, .dtool-message-leave-active {
    transition: all 0.3s ease-in-out;
}

.dtool-message-enter-from, .dtool-message-leave-to {
    transform: translateY(-100%);
    opacity: 0;
}
</style>
