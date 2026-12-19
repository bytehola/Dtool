import {readFileSync} from "node:fs"
import {beforeEach, describe, expect, it, vi} from "vitest"

const workerSource = readFileSync(new URL("../public/_worker.js", import.meta.url), "utf8")
const workerModule = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(workerSource)}`)
const worker = workerModule.default
const deploySource = readFileSync(new URL("../../../scripts/deploy-cloudflare.mjs", import.meta.url), "utf8")
const assetsIgnore = readFileSync(new URL("../public/.assetsignore", import.meta.url), "utf8")

const createEnvironment = () => ({
    ASSETS: {
        fetch: vi.fn((request: Request) => new Response(`asset:${new URL(request.url).pathname}`)),
    },
})

describe("cloudflare deployment", () => {
    beforeEach(() => {
        vi.unstubAllGlobals()
    })

    it("routes proxy requests to the worker before static assets", () => {
        expect(deploySource).toContain('binding: "ASSETS"')
        expect(deploySource).toContain('run_worker_first: ["/api/proxy"]')
        expect(assetsIgnore).toContain(".wrangler/")
    })

    it("serves static assets outside the proxy path", async () => {
        const environment = createEnvironment()
        const response = await worker.fetch(new Request("https://dctool.bytehola.com/tool"), environment)
        expect(await response.text()).toBe("asset:/tool")
        expect(environment.ASSETS.fetch).toHaveBeenCalledOnce()
    })

    it("returns not found when an assets binding is unavailable", async () => {
        const response = await worker.fetch(new Request("https://dctool.bytehola.com/_worker.js"), {})
        expect(response.status).toBe(404)
    })

    it("forwards allowed proxy requests", async () => {
        const upstream = new Response('{"ok":true}', {status: 200, headers: {"Content-Type": "application/json"}})
        const fetchMock = vi.fn().mockResolvedValue(upstream)
        vi.stubGlobal("fetch", fetchMock)
        const environment = createEnvironment()
        const request = new Request("https://dctool.bytehola.com/api/proxy", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Dtool-Proxy-Url": "https://armconverter.com/api/convert",
            },
            body: "{}",
        })

        const response = await worker.fetch(request, environment)

        expect(response.status).toBe(200)
        expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
        expect(await response.text()).toBe('{"ok":true}')
        const forwardedRequest = fetchMock.mock.calls[0][0] as URL
        const forwardedHeaders = fetchMock.mock.calls[0][1].headers as Headers
        expect(forwardedRequest.toString()).toBe("https://armconverter.com/api/convert")
        expect(forwardedHeaders.has("Dtool-Proxy-Url")).toBe(false)
    })

    it("rejects targets outside the proxy allowlist", async () => {
        const fetchMock = vi.fn()
        vi.stubGlobal("fetch", fetchMock)
        const response = await worker.fetch(new Request("https://dctool.bytehola.com/api/proxy", {
            headers: {"Dtool-Proxy-Url": "https://example.com/private"},
        }), createEnvironment())
        expect(response.status).toBe(403)
        expect(fetchMock).not.toHaveBeenCalled()
    })
})
