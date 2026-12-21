<template>
    <Align class="dtool-github" gap="none">
        <button type="button" class="dtool-github-name" @click="openUrl(`https://github.com/bytehola/Dtool`)">
            <Icon name="github" :size="12"/>
            <strong>Dtool</strong>
        </button>
    </Align>
</template>

<script setup lang="ts">
import {openUrl} from "@/helper/helper"
</script>

<style scoped>
.dtool-github button {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    column-gap: 5px;
    height: 24px;
    padding: 2px 7px;
    border: 1px solid var(--form-element-border-color);
    border-radius: var(--border-radius);
    background: transparent;
    color: var(--dtool-color-secondary);
    font-size: var(--dtool-font-navigation);
}

.dtool-github button:hover {
    border-color: var(--dtool-primary);
    color: var(--dtool-primary);
}
</style>
