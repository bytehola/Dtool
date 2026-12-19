<template>
    <footer class="dtool-simple-statusbar">
        <Notice/>
        <span class="dtool-simple-version">Dtool v{{ version }}</span>
    </footer>
</template>

<script setup lang="ts">
import Notice from "../../Notice.vue"
import {version} from "@/helper/util"
</script>

<style scoped>
.dtool-simple-statusbar {
    display: grid;
    min-height: 2.25rem;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--dtool-space-2);
    padding: 0 var(--dtool-space-3);
    border-top: 1px solid var(--dtool-border-subtle);
    background: var(--dtool-surface-elevated);
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.dtool-simple-statusbar :deep(.dtool-notice),
.dtool-simple-statusbar :deep(.dtool-notice-list-item) {
    height: 2.25rem;
}

.dtool-simple-statusbar :deep(.dtool-notice-list-item) {
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-caption);
}

.dtool-simple-version {
    color: var(--dtool-text-tertiary);
    font-size: var(--dtool-font-caption);
    font-variant-numeric: tabular-nums;
}

@media (max-width: 768px) {
    .dtool-simple-statusbar {
        min-height: var(--dtool-touch-target);
        padding: 0 var(--dtool-space-2);
    }
}
</style>
