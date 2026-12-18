import {describe, expect, it} from "vitest";
import {detectSqlParameterStyle, fillSqlParameters} from "./util";

const translate = (key: string, values: string[] = []) => {
    if (key === "sqlFillParameter_named_param_missing") {
        return `missing:${values[0]}`
    }
    if (key === "sqlFillParameter_parameter_too_little") {
        return "not-enough-parameters"
    }
    return key
}

describe("sql parameter filling", () => {
    it("ignores question marks inside the reported MySQL REGEXP pattern", () => {
        const sql = "select TRIM(d.content) REGEXP '^[+-]?[0-9]+([.][0-9]+)?$',d.id from sc_div d where d.id = ?;";

        const result = fillSqlParameters(sql, "1645512743732000029(String)", translate);

        expect(result).toContain("'^[+-]?[0-9]+([.][0-9]+)?$'");
        expect(result).toMatch(/d\.id\s*=\s*'1645512743732000029';/);
    });

    it("ignores placeholders in strings, identifiers and comments", () => {
        const sql = [
            "select ?, '?', \"?\", `?`, [column?]",
            "-- comment ?",
            "/* block ? */",
            "# mysql comment ?",
            "from demo where id = ?",
        ].join("\n");

        const result = fillSqlParameters(sql, "1(Integer),2(Integer)", translate);

        expect(result).toContain("select 1, '?', \"?\", `?`, [column?]");
        expect(result).toContain("-- comment ?");
        expect(result).toContain("/* block ? */");
        expect(result).toContain("# mysql comment ?");
        expect(result).toContain("where id = 2");
    });

    it("ignores named placeholders inside quoted text and PostgreSQL casts", () => {
        const sql = "select ':id'::text, :id::bigint, ':name' from demo";
        const params = "id=7(Integer),name=demo(String)";

        expect(detectSqlParameterStyle(sql)).toBe("colon");
        expect(fillSqlParameters(sql, params, translate))
            .toBe("select ':id'::text, 7::bigint, ':name' from demo");
    });

    it("reports missing named parameters", () => {
        expect(() => fillSqlParameters("select :id", "", translate)).not.toThrow();
        expect(() => fillSqlParameters("select :id", "name=demo(String)", translate))
            .toThrow("missing:id");
    });

    it("supports MyBatis placeholders without touching quoted text", () => {
        const sql = "select '#{id}', #{id}, '/* #{name} */' from demo";

        expect(detectSqlParameterStyle(sql)).toBe("mybatis");
        expect(fillSqlParameters(sql, "id=9(Long)", translate))
            .toBe("select '#{id}', 9, '/* #{name} */' from demo");
    });
});
