<template>
    <footer class="dtool-simple-bottom">
        <button type="button" class="dtool-simple-bottom-label" @click="openTools = !openTools">
            {{ $t(`main_category_common`) }}
        </button>
        <div class="dtool-simple-bottom-tools">
            <button
                v-for="tool in tools"
                :key="tool.name"
                type="button"
                class="dtool-simple-bottom-tool"
                :class="storeOperate.items.tool === tool.name ? 'dtool-simple-bottom-tool-current' : ''"
                :aria-current="storeOperate.items.tool === tool.name ? 'page' : undefined"
                @click="redirectTool(tool.name)"
            >
                <span>{{ $t(`tool_${tool.name}`) }}</span>
                <AiBadge v-if="toolSupportsAi(tool.name)" variant="inline"/>
            </button>
        </div>
    </footer>
    <ExtendPage v-model="openTools">
        <Tools/>
    </ExtendPage>
</template>

<script setup lang="ts">
import {computed, ref} from "vue"
import useSetting from "@/store/setting"
import Tools from "../../Tools.vue"
import {getTool} from "@/config"
import useOperate from "@/store/operate"
import AiBadge from "@/components/AiBadge.vue"
import {toolSupportsAi} from "@/helper/ai"

const storeSetting = useSetting()
const storeOperate = useOperate()
const openTools = ref(false)

const tools = computed(() => {
    return storeOperate.getSmartCommon(storeSetting.items.common).map(name => getTool(name))
})

const redirectTool = (tool: string) => storeOperate.redirectTool(tool)
</script>

<style scoped>
.dtool-simple-bottom {
    display: grid;
    min-height: 2.75rem;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: var(--dtool-space-2);
    padding: 0 var(--dtool-space-3);
    border-top: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-elevated);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.dtool-simple-bottom-label {
    border: 0;
    background: transparent;
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-footnote);
    font-weight: 600;
}

.dtool-simple-bottom-tools {
    display: flex;
    min-width: 0;
    gap: var(--dtool-space-1);
    overflow-x: auto;
    scrollbar-width: none;
}

.dtool-simple-bottom-tools::-webkit-scrollbar {
    display: none;
}

.dtool-simple-bottom-tool {
    display: inline-flex;
    min-height: 2rem;
    flex: none;
    width: auto;
    align-items: center;
    gap: var(--dtool-space-2);
    padding: 0 var(--dtool-space-2);
    border: 1px solid transparent;
    border-radius: var(--dtool-radius-sm);
    background: transparent;
    color: var(--dtool-text-secondary);
    font-size: var(--dtool-font-footnote);
    white-space: nowrap;
}

.dtool-simple-bottom-tool:hover {
    background: var(--dtool-surface-hover);
    color: var(--dtool-text-primary);
}

.dtool-simple-bottom-tool-current {
    border-color: var(--dtool-border-subtle);
    background: var(--dtool-surface-secondary);
    color: var(--dtool-text-primary);
}

@media (max-width: 640px) {
    .dtool-simple-bottom {
        min-height: var(--dtool-touch-target);
        padding: 0 var(--dtool-space-2);
    }

    .dtool-simple-bottom-tool {
        min-height: var(--dtool-touch-target);
    }
}
</style>
EOF
sed -i '' 's/^+//' packages/dtool-core/src/block/layout/simple/Bottom.vue
