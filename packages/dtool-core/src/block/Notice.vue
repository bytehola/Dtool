<template>
    <div class="dtool-notice">
        <div class="dtool-notice-list-item" :style="props.center ? {justifyContent:`center`} : {}">
            <Icon name="message" :size="14"/>
            <Link @click="openUrl('https://github.com/bytehola/Dtool/issues')">{{ $t('main_ui_issues') }}</Link>
        </div>
    </div>
</template>
<script setup lang="ts">
import {openUrl} from "@/helper/helper";

const props = defineProps({
    center: {
        type: Boolean,
        default: false
    },
})
</script>

<style scoped>
.dtool-notice {
    height: 28px;
    overflow: hidden;
}

.dtool-notice-list-item {
    height: 28px;
    font-size: var(--dtool-font-footnote);
    display: flex;
    align-items: center;
    column-gap: 5px;
}
</style>
