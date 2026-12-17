import {copyCoreDist, release, version} from "ctool-adapter-base";
import {releaseFeatures} from "ctool-adapter-utools";
import {cpSync, mkdirSync, readFileSync, rmSync, writeFileSync} from "fs";
import {join} from "path";

const tempPath = join(__dirname, "../_temp");
rmSync(tempPath, {recursive: true, force: true});
mkdirSync(tempPath);

copyCoreDist(tempPath);
cpSync(join(__dirname, "../../utools/resources"), tempPath, {recursive: true});

const utoolsPlugin = JSON.parse(readFileSync(join(tempPath, "plugin.json"), "utf-8"));
const ztoolsPlugin = {
    name: "ctool-plus",
    title: utoolsPlugin.pluginName,
    description: utoolsPlugin.description,
    version: version(),
    platform: ["win32", "darwin", "linux"],
    main: utoolsPlugin.main,
    logo: utoolsPlugin.logo,
    preload: utoolsPlugin.preload,
    author: utoolsPlugin.author,
    homepage: utoolsPlugin.homepage,
    features: releaseFeatures,
};
writeFileSync(join(tempPath, "plugin.json"), JSON.stringify(ztoolsPlugin, null, 4), "utf-8");

for (const htmlFile of ["tool.html", "index.html"]) {
    const htmlPath = join(tempPath, htmlFile);
    try {
        const html = readFileSync(htmlPath, "utf-8");
        writeFileSync(htmlPath, html.replace(/ crossorigin/g, ""), "utf-8");
    } catch {
    }
}

(async () => {
    console.info(`ztools: ${await release(tempPath, "ztools")}`);
    rmSync(tempPath, {recursive: true, force: true});
})();
