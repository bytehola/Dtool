import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {existsSync, readFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageVersion = JSON.parse(readFileSync(join(root, "package.json"), "utf-8")).version;
const artifacts = [
    {file: "dtool_chrome.zip", type: "chrome", metadata: "manifest.json"},
    {file: "dtool_edge.zip", type: "edge", metadata: "manifest.json"},
    {file: "dtool_firefox.zip", type: "firefox", metadata: "manifest.json"},
    {file: "dtool_utools.zip", type: "utools", metadata: "plugin.json"},
    {file: "dtool_web.zip", type: "web"},
    {file: "dtool_ztools.zip", type: "ztools", metadata: "plugin.json"},
];

const assertArchiveEntry = (entries, path, artifactType) => {
    if (!entries.has(path)) {
        throw new Error(`${artifactType}: missing ${path}`);
    }
};

const readArchiveEntry = (archivePath, path) => {
    return execFileSync("unzip", ["-p", archivePath, path], {encoding: "utf-8"});
};

const assertNoPlaceholders = (content, artifactType) => {
    if (content.includes("##")) {
        throw new Error(`${artifactType}: unresolved package placeholder`);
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
    let metadata = null;
    if (artifact.metadata) {
        const metadataText = readArchiveEntry(archivePath, artifact.metadata);
        assertNoPlaceholders(metadataText, artifact.type);
        metadata = JSON.parse(metadataText);
        if (metadata.version !== packageVersion) {
            throw new Error(`${artifact.type}: metadata version ${metadata.version} != package version ${packageVersion}`);
        }

        if (["utools", "ztools"].includes(artifact.type)) {
            assertArchiveEntry(entries, metadata.main, artifact.type);
            assertArchiveEntry(entries, metadata.logo, artifact.type);
            assertArchiveEntry(entries, metadata.preload, artifact.type);

            if (!Array.isArray(metadata.features) || metadata.features.length === 0) {
                throw new Error(`${artifact.type}: features must not be empty`);
            }
            for (const feature of metadata.features) {
                const functionCommands = (feature.cmds ?? []).filter(command => typeof command === "string");
                if (functionCommands.length < 1 || functionCommands.length > 5) {
                    throw new Error(`${artifact.type}: ${feature.code} has ${functionCommands.length} function commands`);
                }
            }
        }
    }

    if (artifact.type === "utools" && metadata.pluginName !== "Dtool") {
        throw new Error("utools: pluginName is required");
    }
    if (artifact.type === "ztools") {
        if (!metadata.name || metadata.title !== "Dtool" || !Array.isArray(metadata.platform)) {
            throw new Error("ztools: name, title and platform are required");
        }
    }
    if (["chrome", "edge", "firefox"].includes(artifact.type)) {
        const messages = JSON.parse(readArchiveEntry(archivePath, "_locales/zh_CN/messages.json"));
        if (messages.main_manifest_default_title.message !== "Dtool") {
            throw new Error(`${artifact.type}: manifest title must be Dtool`);
        }
    }
    if (artifact.type === "web" && !readArchiveEntry(archivePath, "tool.html").includes(`name="dtool-version" content="${packageVersion}"`)) {
        throw new Error("web: dtool-version meta is missing or mismatched");
    }
    const sha256 = createHash("sha256").update(readFileSync(archivePath)).digest("hex");
    console.log(`${artifact.type}: ok ${artifact.file} ${sha256}`);
}
