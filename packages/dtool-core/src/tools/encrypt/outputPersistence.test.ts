import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";

const collectVueFiles = (directory: string): string[] => {
    return readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
        const path = join(directory, entry.name);
        return entry.isDirectory()
            ? collectVueFiles(path)
            : path.endsWith(".vue") ? [path] : [];
    });
};

describe("encrypt output persistence", () => {
    it("saves output option changes for every encryption tool", () => {
        const encryptionDirectory = new URL(".", import.meta.url).pathname;
        const files = collectVueFiles(encryptionDirectory);
        const missing = files.filter(file => {
            const source = readFileSync(file, "utf8");
            return source.includes("<TextOutput") && !source.includes('@success="action.save()"');
        });

        expect(missing).toEqual([]);
    });
});
