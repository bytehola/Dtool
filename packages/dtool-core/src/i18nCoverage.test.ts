import {readFileSync, readdirSync, statSync} from "node:fs"
import {join} from "node:path"
import {fileURLToPath} from "node:url"
import {describe, expect, it} from "vitest"
import {locales} from "@/buildDataTemp"

const sourceRoot = fileURLToPath(new URL("./", import.meta.url))
const literalKeyPattern = /\$t\(\s*(['"])([^'"`$]+)\1\s*(?:,|\))/g

const sourceFiles = (directory: string): string[] => {
    return readdirSync(directory).flatMap(name => {
        const path = join(directory, name)
        const stat = statSync(path)
        if (stat.isDirectory()) {
            return ["node_modules", "dist"].includes(name) ? [] : sourceFiles(path)
        }
        return /\.(vue|ts)$/.test(name) && !name.endsWith(".test.ts") && name !== "buildDataTemp.ts"
            ? [path]
            : []
    })
}

describe("i18n literal key coverage", () => {
    it("keeps every literal $t key present in both generated locales", () => {
        const missing = sourceFiles(sourceRoot).flatMap(file => {
            const text = readFileSync(file, "utf-8")
            return [...text.matchAll(literalKeyPattern)]
                .map(match => match[2])
                .filter(key => !(key in locales.detail.zh_CN) || !(key in locales.detail.en))
                .map(key => `${file}: ${key}`)
        })

        expect(missing).toEqual([])
    })
})
