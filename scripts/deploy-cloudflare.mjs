import {readFileSync} from "node:fs"
import {spawnSync} from "node:child_process"
import {fileURLToPath} from "node:url"
import {join} from "node:path"

const root = fileURLToPath(new URL("../", import.meta.url))
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const cloudflareConfig = readFileSync(
    join(root, "packages/dtool-adapter/web/cloudflare.config.ts"),
    "utf8",
)
const readConfigValue = (pattern, name) => {
    const value = cloudflareConfig.match(pattern)?.[1]
    if (!value) {
        throw new Error(`Cloudflare config is missing ${name}`)
    }
    return value
}

const dryRun = process.argv.includes("--dry-run")
const domain = process.env.CLOUDFLARE_DOMAIN || "dctool.bytehola.com"
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
    || readConfigValue(/accountId:\s*"([^"]+)"/, "accountId")
const workerName = readConfigValue(/name:\s*"([^"]+)"/, "worker name")
const compatibilityDate = readConfigValue(/compatibilityDate:\s*"([^"]+)"/, "compatibility date")
const environment = {
    ...process.env,
    CLOUDFLARE_ACCOUNT_ID: accountId,
    DTOOL_VERSION: packageJson.version,
}

const run = (command, args) => {
    const result = spawnSync(command, args, {
        cwd: root,
        env: environment,
        stdio: "inherit",
    })
    if (result.error) {
        throw result.error
    }
    if (result.status !== 0) {
        process.exit(result.status ?? 1)
    }
}

run("pnpm", ["run", "build"])
run("pnpm", [
    "--filter",
    "dtool-adapter-web",
    "exec",
    "wrangler",
    "deploy",
    "../../dtool-core/dist",
    "--name",
    workerName,
    "--compatibility-date",
    compatibilityDate,
    "--domains",
    domain,
    ...(dryRun ? ["--dry-run"] : []),
])
