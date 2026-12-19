import {describe, expect, it} from "vitest"
import {getErrorMessage} from "./error"

describe("getErrorMessage", () => {
    it("使用 Error 的 message", () => {
        expect(getErrorMessage(new Error("请求失败"), "未知错误")).toBe("请求失败")
    })

    it("读取带 message 字段的异常对象", () => {
        expect(getErrorMessage({message: "接口超时"}, "未知错误")).toBe("接口超时")
    })

    it("使用非空字符串", () => {
        expect(getErrorMessage("解析失败", "未知错误")).toBe("解析失败")
    })

    it("对空值使用兜底文案", () => {
        expect(getErrorMessage(null, "未知错误")).toBe("未知错误")
        expect(getErrorMessage("", "未知错误")).toBe("未知错误")
    })
})
