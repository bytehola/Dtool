import {readFileSync} from "node:fs"
import {describe, expect, it} from "vitest"

const readSource = (path: string): string => {
    return readFileSync(new URL(path, import.meta.url), "utf8")
}

describe("frontend structure contracts", () => {
    it("binds the search root used for outside-click detection", () => {
        expect(readSource("./block/Search.vue")).toContain('<div ref="root" class="dtool-search"')
    })

    it("keeps the tool navigation above content in both layout modes", () => {
        expect(readSource("./block/layout/complex/Header.vue")).toContain("<TopNavigation/>")
        expect(readSource("./block/layout/simple/Header.vue")).toContain("<ComplexHeader/>")
    })

    it("gives select menus an elevated surface", () => {
        const source = readSource("./components/ui/Select.vue")
        expect(source).toContain("background: var(--dtool-surface-elevated);")
        expect(source).toContain("z-index: 1000;")
    })
})
