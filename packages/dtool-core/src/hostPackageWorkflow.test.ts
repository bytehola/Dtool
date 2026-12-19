import {readFileSync} from "node:fs"
import {describe, expect, it} from "vitest"

const readWorkflow = (name: string): string => {
    return readFileSync(new URL(`../../../.github/workflows/${name}.yml`, import.meta.url), "utf8")
}

const hostAdapters = ["chrome", "edge", "firefox", "utools", "ztools", "web"]

describe("host package workflows", () => {
    it.each(["build", "release"])("%s workflow packages every verified host adapter", workflowName => {
        const workflow = readWorkflow(workflowName)

        for (const adapter of hostAdapters) {
            expect(workflow).toContain(`pnpm --filter dtool-adapter-${adapter} run platform-release`)
        }
    })

    it("verifies host artifacts after packaging in the build workflow", () => {
        const workflow = readWorkflow("build")
        const lastPackageCommand = workflow.indexOf("pnpm --filter dtool-adapter-web run platform-release")
        const verifyCommand = workflow.indexOf("pnpm run verify:packages")

        expect(lastPackageCommand).toBeGreaterThan(-1)
        expect(verifyCommand).toBeGreaterThan(lastPackageCommand)
    })
})
