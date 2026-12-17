import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {existsSync, readFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageVersion = JSON.parse(readFileSync(join(root, "package.json"), "utf-8")).version;
const artifacts = [
    {file: "ctool_utools.zip", type: "utools"},
    {file: "ctool_ztools.zip", type: "ztools"},
];

const assertArchiveEntry = (entries, path, artifactType) => {
    if (!entries.has(path)) {
        throw new Error(`${artifactType}: missing ${path}`);
    }
};

for (const artifact of artifacts) {
    const archivePath = join(root, "_release", artifact.file);
    if (!existsSync(archivePath)) {
        throw new Error(`${artifact.type}: archive not found at ${archivePath}`);
    }

    execFileSync("unzip", ["-t", archivePath], {stdio: "ignore"});
    const entries = new Set(
        execFileSync("unzip", ["-Z1", archivePath], {encoding: "utf-8"})
            .split("\n")
            .map(entry => entry.trim())
            .filter(Boolean),
    );
    const plugin = JSON.parse(
        execFileSync("unzip", ["-p", archivePath, "plugin.json"], {encoding: "utf-8"}),
    );

    if (plugin.version !== packageVersion) {
        throw new Error(`${artifact.type}: plugin version ${plugin.version} != package version ${packageVersion}`);
    }
    assertArchiveEntry(entries, plugin.main, artifact.type);
    assertArchiveEntry(entries, plugin.logo, artifact.type);
    assertArchiveEntry(entries, plugin.preload, artifact.type);

    if (!Array.isArray(plugin.features) || plugin.features.length === 0) {
        throw new Error(`${artifact.type}: features must not be empty`);
    }
    for (const feature of plugin.features) {
        const functionCommands = (feature.cmds ?? []).filter(command => typeof command === "string");
        if (functionCommands.length < 1 || functionCommands.length > 5) {
            throw new Error(`${artifact.type}: ${feature.code} has ${functionCommands.length} function commands`);
        }
    }

    if (artifact.type === "utools" && !plugin.pluginName) {
        throw new Error("utools: pluginName is required");
    }
    if (artifact.type === "ztools" && (!plugin.name || !plugin.title || !Array.isArray(plugin.platform))) {
        throw new Error("ztools: name, title and platform are required");
    }

    const sha256 = createHash("sha256").update(readFileSync(archivePath)).digest("hex");
    console.log(`${artifact.type}: ok ${artifact.file} ${sha256}`);
}
