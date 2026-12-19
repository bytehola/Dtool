const PROXY_PATH = "/api/proxy"
const ALLOWED_HOSTS = new Set(["api.jdoodle.com", "armconverter.com"])
const CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Dtool-Proxy-Url, Authorization, Content-Type, If-Match, If-Modified-Since, If-None-Match, If-Unmodified-Since, X-CSRF-TOKEN, X-Requested-With",
}

const errorResponse = (message, status) => {
    return new Response(message, {status, headers: CORS_HEADERS})
}

export default {
    async fetch(request, env) {
        const requestUrl = new URL(request.url)
        if (requestUrl.pathname !== PROXY_PATH) {
            if (env.ASSETS) {
                return env.ASSETS.fetch(request)
            }
            return new Response("Not Found", {status: 404})
        }
        if (request.method === "OPTIONS") {
            return new Response(null, {status: 204, headers: CORS_HEADERS})
        }

        const proxyUrl = request.headers.get("Dtool-Proxy-Url")
        if (!proxyUrl) {
            return errorResponse("Missing Dtool-Proxy-Url", 400)
        }

        let targetUrl
        try {
            targetUrl = new URL(proxyUrl)
        } catch {
            return errorResponse("Invalid Dtool-Proxy-Url", 400)
        }
        if (targetUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(targetUrl.hostname)) {
            return errorResponse("Target host is not allowed", 403)
        }

        const headers = new Headers(request.headers)
        headers.delete("Dtool-Proxy-Url")
        headers.delete("host")
        headers.delete("origin")
        headers.delete("referer")

        try {
            const hasBody = request.method !== "GET" && request.method !== "HEAD"
            const upstream = await fetch(targetUrl, {
                method: request.method,
                headers,
                body: hasBody ? request.body : undefined,
                redirect: "manual",
            })
            const responseHeaders = new Headers(upstream.headers)
            Object.entries(CORS_HEADERS).forEach(([name, value]) => responseHeaders.set(name, value))
            return new Response(upstream.body, {
                status: upstream.status,
                statusText: upstream.statusText,
                headers: responseHeaders,
            })
        } catch {
            return errorResponse("Proxy request failed", 502)
        }
    },
}
