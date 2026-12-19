<template>
    <div class="dtool-card" :style="style">
        <div class="dtool-card-header" v-if="title !== ''">
            <div class="dtool-card-title">{{ title }}</div>
            <div class="dtool-card-extra">
                <slot name="extra"></slot>
            </div>
        </div>
        <div class="dtool-card-body" :style="{padding:`${padding}`}" ref="body">
            <slot></slot>
        </div>
    </div>
</template>
<script setup lang="ts">
import {sizeConvert} from "../util"
import {StyleValue, onMounted, onUnmounted} from "vue";
import {componentResizeDispatch} from "@/event";

const props = defineProps({
    title: {
        type: String,
        default: ""
    },
    padding: {
        type: String,
        default: "var(--dtool-space-3)"
    },
    height: {
        type: [Number, String],
        default: ""
    }
})
const body = $ref<HTMLElement | null>(null)

onMounted(() => {
    body?.addEventListener('scroll', componentResizeDispatch)
})

onUnmounted(() => {
    body?.removeEventListener('scroll', componentResizeDispatch)
})

const style = $computed(() => {
    const css: StyleValue = {}
    if (props.height) {
        css.height = sizeConvert(props.height)
    }
    if (props.title === "") {
        css.gridTemplateRows = 'minmax(0px, 1fr)'
    }
    return css
})
</script>
<style>
.dtool-card {
    width: 100%;
    background: var(--dtool-surface);
    border: 1px solid var(--dtool-border-subtle);
    border-radius: var(--dtool-radius-card);
    display: grid;
    grid-template-rows: auto minmax(0px, 1fr);
    height: auto;
    box-shadow: var(--dtool-shadow-card);
    overflow: hidden;
}

.dtool-card-header {
    padding: 0 var(--dtool-space-3) 0 var(--dtool-space-4);
    background: var(--dtool-surface-secondary);
    border-bottom: 1px solid var(--dtool-border-subtle);
    display: flex;
    height: 2.75rem;
    justify-content: space-between;
    align-items: center;
}

.dtool-card-title, .dtool-card-extra {
    font-size: var(--dtool-font-body);
}

.dtool-card-title {
    font-weight: 600;
}

.dtool-card-body {
    overflow-y: auto;
}
</style>
