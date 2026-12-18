<template>
    <header class="dtool-header">
        <div class="dtool-container">
            <div class="dtool-header-top">
                <a href="/" class="dtool-logo">
                    <div class="dtool-logo-image">
                        <Logo />
                    </div>
                    <span class="dtool-site-name">Dtool</span>
                </a>
                <div class="dtool-option">
                    <a href="https://github.com/bytehola/Dtool" rel="external nofollow noreferrer" target="_blank">
                        <img
                            alt="GitHub Repo stars"
                            style="height: 26px; opacity: 0.8"
                            src="https://img.shields.io/github/stars/bytehola/Dtool?style=social"
                        />
                    </a>
                    <a class="dtool-theme dtool-hover-opacity" @click="setting.update('theme')">
                        <Theme />
                    </a>
                    <a class="dtool-locale dtool-hover-opacity" @click="setting.update('locale')">
                        <Lang />
                    </a>
                    <Tooltip :content="translation('suggest')">
                        <a
                            class="dtool-suggest dtool-hover-opacity"
                            href="https://github.com/bytehola/Dtool/issues/new"
                            target="_blank"
                        >
                            <Suggest />
                        </a>
                    </Tooltip>
                </div>
            </div>
            <div class="dtool-header-bottom">
                <h1>{{ translation("short_description") }}</h1>
                <h2>{{ translation("description") }}</h2>
                <div class="dtool-use">
                    <div class="dtool-use-button">
                        <a href="./tool.html" class="dtool-hover-opacity">
                            {{ translation("online") }}
                        </a>
                        <a @click="pwaInstaller?.()" v-if="pwaInstaller !== null" class="dtool-hover-opacity">
                            {{ translation("install") }}
                        </a>
                        <a
                            href="https://github.com/bytehola/Dtool/releases/latest"
                            target="_blank"
                            class="dtool-hover-opacity"
                        >
                            {{ translation("download") }}
                        </a>
                    </div>
                    <a class="dtool-use-time dtool-hover-opacity" href="https://github.com/bytehola/Dtool">
                        Dtool v{{ version }} {{ translation("main_last_updated") }}{{ formatDate(buildTimestamp) }}
                    </a>
                    <div class="dtool-platform">
                        <Tooltip :content="`Windows ${translation('application')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-hover-opacity"
                            >
                                <Windows />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Mac OS ${translation('application')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-hover-opacity"
                            >
                                <Mac />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Linux ${translation('application')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-hover-opacity dtool-platform-bg"
                            >
                                <Linux />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Google Chrome ${translation('extension')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-hover-opacity dtool-platform-bg"
                            >
                                <Chrome />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Microsoft Edge ${translation('extension')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-hover-opacity dtool-platform-bg"
                            >
                                <Edge />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Firefox ${translation('extension')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-hover-opacity"
                            >
                                <Firefox />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Utools ${translation('extension')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-platform-bg dtool-hover-opacity"
                            >
                                <Utools />
                            </a>
                        </Tooltip>
                        <Tooltip :content="`Arch Linux ${translation('application')}`">
                            <a
                                href="https://github.com/bytehola/Dtool/releases/latest"
                                target="_blank"
                                class="dtool-platform-bg dtool-hover-opacity"
                            >
                                <Arc />
                            </a>
                        </Tooltip>
                    </div>
                </div>
            </div>
        </div>
    </header>
    <section class="dtool-list">
        <div class="dtool-search">
            <input :placeholder="translation(`main_search_placeholder`)" v-model="keyword" />
            <Search />
        </div>
        <div class="dtool-list-block">
            <div class="dtool-list-item" v-if="searchItems.length > 0">
                <a :href="tool.url" v-for="tool in searchItems" class="dtool-hover-opacity">
                    {{ tool.label }}
                </a>
            </div>
            <div class="dtool-list-item-null" v-else>{{ translation("main_ui_null") }}</div>
        </div>
        <div class="dtool-list-block" v-for="cate in categories">
            <div class="dtool-list-name">
                <span>{{ translation(`main_category_${cate.name}`) }}</span>
                <span></span>
            </div>
            <div class="dtool-list-item">
                <template v-for="tool in cate.tools">
                    <a
                        :href="`/tool.html#${item.getRouter()}`"
                        v-for="item in tool.features"
                        class="dtool-hover-opacity"
                    >
                        {{
                            `${translation(`tool_${item.tool.name}`)}${
                                item.tool.isSimple() ? `` : ` - ${translation(`tool_${item.tool.name}_${item.name}`)}`
                            }`
                        }}
                    </a>
                </template>
            </div>
        </div>
    </section>
    <footer class="dtool-footer">
        <section class="dtool-contribution">
            <span></span>
            <h3>{{ translation(`contribution_1`) }}</h3>
            <p>{{ translation(`contribution_2`) }}</p>
            <a href="https://github.com/bytehola/Dtool" class="dtool-contribution-button dtool-hover-opacity">
                <Github />
                <span>Dtool GitHub</span>
            </a>
            <a href="https://github.com/bytehola/Dtool/graphs/contributors" style="text-align: center" target="_blank">
                <img src="https://contrib.rocks/image?repo=bytehola/Dtool" style="max-width: 90%" />
            </a>
        </section>
        <p>© {{ new Date().getFullYear() }} Dtool, All rights reserved.</p>
    </footer>
</template>

<script setup lang="ts">
import Logo from "./statics/logo.svg?component";
import Github from "./statics/github.svg?component";
import Theme from "./statics/theme.svg?component";
import Lang from "./statics/lang.svg?component";
import Chrome from "./statics/chrome.svg?component";
import Edge from "./statics/edge.svg?component";
import Firefox from "./statics/firefox.svg?component";
import Linux from "./statics/linux.svg?component";
import Mac from "./statics/mac.svg?component";
import Windows from "./statics/windows.svg?component";
import Utools from "./statics/utools.svg?component";
import Arc from "./statics/arc.svg?component";
import Suggest from "./statics/suggest.svg?component";
import Search from "./statics/search.svg?component";
import Tooltip from "./Tooltip.vue";
import { ref, onMounted, computed } from "vue";
import { version, buildTimestamp, useSetting, translation, search } from "@/helper";
import { categories as _categories, CategoryInterface } from "dtool-config";

const pwaInstaller = ref<(() => void) | null>(null);
const setting = useSetting();
const keyword = ref("");
const categories: CategoryInterface[] = _categories;

onMounted(() => {
    window.addEventListener("dtool_pwa_install", (event: any) => {
        pwaInstaller.value = event.detail.installer;
    });
    window.addEventListener("dtool_service_worker_update", (event: any) => {
        event.detail.update();
    });
});

const searchItems = computed(() => search(keyword.value));

const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const hour = date.getHours().toString().padStart(2, "0");
    const minute = date.getMinutes().toString().padStart(2, "0");
    const second = date.getSeconds().toString().padStart(2, "0");
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};
</script>
