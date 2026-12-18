<template>
    <div style="cursor: pointer" @click="$copy(`${props.value}`)" class="dtool-ipcalc-item">
        <div class="dtool-ipcalc-item-value">{{ props.value }}</div>
        <div class="dtool-ipcalc-item-title" v-if="props.title !== ''">{{ props.title }}</div>
    </div>
</template>

<script lang="ts" setup>
const props = defineProps({
    title: {
        type: String,
        default: ""
    },
    value: {
        type: [String,Number],
        default: ""
    }
})
</script>
<style scoped>
.dtool-ipcalc-item {
    display: inline-block;
    cursor: pointer;
    padding: 5px 16px;
    font-size: .875rem;
}
.dtool-ipcalc-item:hover{
    background-color: var(--primary-focus);
}
.dtool-ipcalc-item-title {
    line-height: 14px;
    font-size: .75rem;
    color: var(--dtool-placeholder-text-color);
}

.dtool-ipcalc-item-value {
    line-height: 18px;
}
</style>
