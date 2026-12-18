import { describe, expect, it } from "vitest";
import jsonMinify from "./jsonMinify";

describe("jsonMinify", () => {
    it("压缩简单 JSON", () => {
        const input = `{
    "name": "test",
    "value": 123
}`;
        expect(jsonMinify(input)).toBe('{"name":"test","value":123}');
    });

    it("移除单行注释", () => {
        const input = `{
    // 这是注释
    "key": "value"
}`;
        expect(jsonMinify(input)).toBe('{"key":"value"}');
    });

    it("移除多行注释", () => {
        const input = `{
    /* 多行
       注释 */
    "key": "value"
}`;
        expect(jsonMinify(input)).toBe('{"key":"value"}');
    });

    it("保留字符串中的空格", () => {
        const input = `{ "key": "hello   world" }`;
        expect(jsonMinify(input)).toBe('{"key":"hello   world"}');
    });

    it("保留字符串中的转义引号", () => {
        const input = `{ "key": "he said \\"hello\\"" }`;
        expect(jsonMinify(input)).toBe('{"key":"he said \\"hello\\""}');
    });

    it("压缩空对象", () => {
        expect(jsonMinify("{ }")).toBe("{}");
        expect(jsonMinify("{\n}")).toBe("{}");
    });

    it("压缩空数组", () => {
        expect(jsonMinify("[ ]")).toBe("[]");
        expect(jsonMinify("[\n]")).toBe("[]");
    });

    it("压缩 Issue #377 示例", () => {
        const input = `[
  {
    "path": "alioss_1526648547467.jpg",
    "company_id": 1,
    "group_id": 1,
    "goods_sn": "abc1234",
    "channel_id": "123abc"
  }
]`;
        expect(jsonMinify(input)).toBe('[{"path":"alioss_1526648547467.jpg","company_id":1,"group_id":1,"goods_sn":"abc1234","channel_id":"123abc"}]');
    });

    it("移除文件末尾的单行注释", () => {
        expect(jsonMinify('{"key":"value"} // comment')).toBe('{"key":"value"}');
    });

    it("嵌套结构", () => {
        const input = `{
    "a": {
        "b": [1, 2, 3]
    }
}`;
        expect(jsonMinify(input)).toBe('{"a":{"b":[1,2,3]}}');
    });
});
