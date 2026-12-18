import {describe, expect, it} from "vitest"
import {parseShellResponse} from "./util"

describe("parseShellResponse", () => {
    it("提取 shell 命令和解释", () => {
        const result = parseShellResponse("```bash\nfind . -type f -name '*.log'\n```\n\n列出当前目录下的日志文件。")
        expect(result.command).toBe("find . -type f -name '*.log'")
        expect(result.explanation).toBe("列出当前目录下的日志文件。")
    })

    it("支持 PowerShell 代码块", () => {
        const result = parseShellResponse("```powershell\nGet-Process | Sort-Object CPU -Descending\n```\n按 CPU 排序进程。")
        expect(result.command).toContain("Get-Process")
    })

    it("没有代码块时保留原始命令", () => {
        const result = parseShellResponse("  ls -la  ")
        expect(result.command).toBe("ls -la")
        expect(result.explanation).toBe("")
    })
})
