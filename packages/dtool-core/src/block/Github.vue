<template>
    <Align class="dtool-github" gap="none">
        <button type="button" class="dtool-github-name" @click="openUrl(`https://github.com/bytehola/Dtool`)">
            <Icon name="github" :size="12"/> <strong>Dtool</strong>
        </button>
        <button type="button" class="dtool-github-star" v-if="star > 0" @click="openUrl(`https://github.com/bytehola/Dtool`)">
            {{ `${star}`.replace(/(\d)(?=(\d{3})+$)/g, "$1,") }}
        </button>
    </Align>
</template>

<script setup lang="ts">
import {onMounted} from "vue"
import axios from "axios";
import storage from "@/helper/storage";
import {openUrl} from "@/helper/helper"

const CACHE_NAME = 'github_star';

let star = $ref(storage.get<number>(CACHE_NAME) || 0)

onMounted(() => {
    if (star === 0) {
        axios({url: 'https://api.github.com/repos/bytehola/Dtool'}).then(({data}) => {
            const count = data.stargazers_count ? parseInt(data.stargazers_count) : 0
            if (count > 0) {
                star = count
                storage.setNoVersion(CACHE_NAME, count, 3700)
            }
        }).catch(() => {
        });
    }
})

</script>

<style scoped>
.dtool-github button {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    column-gap: 5px;
    font-size: 12px;
    height: 24px;
    padding: 2px 5px;
    text-decoration: none;
    background: transparent;
    color: var(--dtool-text-secondary);
}

.dtool-github button:hover {
    color: var(--dtool-primary-hover);
}

.dtool-github .dtool-github-name {
    border: 1px solid var(--form-element-border-color);
    border-radius: var(--dtool-radius-sm) 0 0 var(--dtool-radius-sm);
}

.dtool-github .dtool-github-star {
    border: 1px solid var(--form-element-border-color);
    border-left: none;
    font-weight: bold;
    border-radius: 0 3px 3px 0;
}
</style>
