import {readFileSync} from "node:fs"
import {describe, expect, it} from "vitest"

const styleText = readFileSync(new URL("./statics/style.css", import.meta.url), "utf-8")

const parseVariables = (block: string): Record<string, string> => {
    return Object.fromEntries(
        [...block.matchAll(/--([\w-]+):\s*([^;]+);/g)]
            .map(match => [match[1], match[2].trim()]),
    )
}

const themeVariables = (theme: "light" | "dark"): Record<string, string> => {
    const matched = styleText.match(new RegExp(`\\[data-theme="${theme}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`))
    if (!matched) {
        throw new Error(`Missing ${theme} theme tokens`)
    }
    return parseVariables(matched[1])
}

const luminance = (hex: string): number => {
    const channels = hex.slice(1).match(/../g)?.map(channel => parseInt(channel, 16) / 255) ?? []
    const [red, green, blue] = channels.map(channel => (
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    ))
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const contrastRatio = (foreground: string, background: string): number => {
    const foregroundLuminance = luminance(foreground)
    const backgroundLuminance = luminance(background)
    return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05)
        / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
}

describe("design system tokens", () => {
    it.each(["light", "dark"] as const)("keeps %s text and control contrast accessible", theme => {
        const tokens = themeVariables(theme)
        expect(contrastRatio(tokens["dtool-text-primary"], tokens["dtool-surface"])).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(tokens["dtool-text-secondary"], tokens["dtool-surface"])).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(tokens["dtool-text-tertiary"], tokens["dtool-surface"])).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(tokens["dtool-on-accent"], tokens["dtool-accent"])).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(tokens["dtool-focus-ring"], tokens["dtool-surface"])).toBeGreaterThanOrEqual(3)
        expect(contrastRatio(tokens["dtool-control-border"], tokens["dtool-surface"])).toBeGreaterThanOrEqual(3)
    })

    it("defines desktop and touch control sizes", () => {
        expect(styleText).toContain("--dtool-control-height: 2.25rem")
        expect(styleText).toContain("--dtool-control-height-small: 1.75rem")
        expect(styleText).toContain("--dtool-touch-target: 2.75rem")
    })

    it("keeps keyboard focus and reduced motion in the global contract", () => {
        expect(styleText).toContain("outline: var(--dtool-focus-ring-width) solid var(--dtool-focus-ring)")
        expect(styleText).toContain("@media (prefers-reduced-motion: reduce)")
    })
})
