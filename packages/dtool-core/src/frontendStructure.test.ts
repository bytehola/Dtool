import {readFileSync} from "node:fs"
import {describe, expect, it} from "vitest"

const readSource = (path: string): string => {
    return readFileSync(new URL(path, import.meta.url), "utf8")
}

describe("frontend structure contracts", () => {
    it("binds the search root used for outside-click detection", () => {
        expect(readSource("./block/Search.vue")).toContain('<div ref="root" class="dtool-search"')
    })

    it("uses the v2.13 header and bottom navigation in both layout modes", () => {
        expect(readSource("./block/layout/complex/Header.vue")).toContain('class="dtool-header-middle"')
        expect(readSource("./block/layout/complex/Bottom.vue")).toContain('class="dtool-bottom"')
        expect(readSource("./block/layout/simple/Header.vue")).toContain('class="dtool-header-middle"')
        expect(readSource("./block/layout/simple/Bottom.vue")).toContain('class="dtool-bottom"')
        expect(readSource("./block/layout/complex/Header.vue")).toContain('@wheel="scrollCategoryList"')
        expect(readSource("./block/layout/simple/Bottom.vue")).toContain('@wheel="scrollToolList"')
    })

    it("gives select menus an opaque dropdown surface", () => {
        const source = readSource("./components/ui/Select.vue")
        expect(source).toContain("background-color: var(--dropdown-background-color);")
        expect(source).toContain("z-index: 1000;")
    })

    it("keeps the Dtool header link local", () => {
        const source = readSource("./block/Github.vue")
        expect(source).not.toContain("api.github.com")
        expect(source).not.toContain("axios")
    })

    it("allows long tool pages to scroll vertically", () => {
        const source = readSource("./block/Content.vue")
        expect(source).toContain(".dtool-main-tool {")
        expect(source).toContain("overflow-y: auto;")
    })
})
