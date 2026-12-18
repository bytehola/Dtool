import {describe, expect, it} from "vitest"
import {evaluateRegexTestPlan, parseRegexTestPlan} from "./testLab"

const validPlan = {
    pattern: "^\\d{6}$",
    global: true,
    ignoreCase: false,
    multiline: false,
    dotAll: false,
    cases: [
        {input: "123456", shouldMatch: true, description: "六位数字"},
        {input: "12345", shouldMatch: false, description: "位数不足"},
    ],
}

describe("parseRegexTestPlan", () => {
    it("解析代码块中的测试计划", () => {
        const plan = parseRegexTestPlan(`\`\`\`json\n${JSON.stringify(validPlan)}\n\`\`\``)
        expect(plan.pattern).toBe("^\\d{6}$")
        expect(plan.cases).toHaveLength(2)
    })

    it("拒绝没有测试用例的计划", () => {
        expect(() => parseRegexTestPlan('{"pattern":"test","cases":[]}')).toThrow("no test cases")
    })

    it("拒绝非法正则", () => {
        expect(() => parseRegexTestPlan(JSON.stringify({...validPlan, pattern: "("}))).toThrow()
    })
})

describe("evaluateRegexTestPlan", () => {
    it("在本地验证通过和失败用例", () => {
        const results = evaluateRegexTestPlan(parseRegexTestPlan(JSON.stringify(validPlan)))
        expect(results.every(result => result.passed)).toBe(true)
    })

    it("标记与预期不符的用例", () => {
        const results = evaluateRegexTestPlan({
            ...validPlan,
            cases: [{input: "123456", shouldMatch: false, description: "错误预期"}],
        })
        expect(results[0].actualMatch).toBe(true)
        expect(results[0].passed).toBe(false)
    })
})
