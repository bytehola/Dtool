import {describe, expect, it} from "vitest"
import {parseSqlGenerationResponse} from "./util"

describe("parseSqlGenerationResponse", () => {
    it("提取 SQL 代码块和说明", () => {
        const result = parseSqlGenerationResponse("```sql\nSELECT id, name FROM users WHERE status = 1;\n```\n\n只查询启用用户。")
        expect(result.sql).toBe("SELECT id, name FROM users WHERE status = 1;")
        expect(result.explanation).toBe("只查询启用用户。")
    })

    it("支持多种 SQL 代码块标记并合并多个代码块", () => {
        const result = parseSqlGenerationResponse([
            "```mysql",
            "CREATE TABLE users (id BIGINT PRIMARY KEY);",
            "```",
            "```sql",
            "CREATE INDEX idx_users_status ON users(status);",
            "```",
            "请先执行建表，再执行索引。",
        ].join("\n"))
        expect(result.sql).toContain("CREATE TABLE users")
        expect(result.sql).toContain("CREATE INDEX")
        expect(result.explanation).toBe("请先执行建表，再执行索引。")
    })

    it("没有代码块时保留原始 SQL", () => {
        const result = parseSqlGenerationResponse("  SELECT 1;  ")
        expect(result.sql).toBe("SELECT 1;")
        expect(result.explanation).toBe("")
    })
})
