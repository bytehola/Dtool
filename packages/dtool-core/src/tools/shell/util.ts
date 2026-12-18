export interface ShellResponse {
    command: string
    explanation: string
}

export const parseShellResponse = (response: string): ShellResponse => {
    const blockStart = response.indexOf("```")
    const contentStart = response.indexOf("\n", blockStart + 3)
    const blockEnd = response.indexOf("```", contentStart + 1)
    if (blockStart < 0 || contentStart < 0 || blockEnd < 0) {
        const command = response.trim()
        return {
            command,
            explanation: "",
        }
    }

    return {
        command: response.slice(contentStart + 1, blockEnd).trim(),
        explanation: `${response.slice(0, blockStart)}${response.slice(blockEnd + 3)}`.trim(),
    }
}
