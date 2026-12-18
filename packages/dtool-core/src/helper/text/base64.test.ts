import {Buffer} from "buffer";
import {describe, expect, it} from "vitest";
import Text from "./index";

const encodeUrlEscapedBase64 = (value: string): string => {
    return Buffer.from(value, "utf-8")
        .toString("base64")
        .replaceAll("+", "%2B")
        .replaceAll("/", "%2F")
        .replaceAll("=", "%3D");
};

describe("base64 decoding", () => {
    it("decodes URL-escaped Base64 with Chinese text", () => {
        const source = '{"name":"梁武雄","unit":"德诚物业","path":"https:\\/\\/example.com\\/a"}';
        const content = Text.fromBase64(encodeUrlEscapedBase64(source));

        expect(content.analyseEncoding()).toBe("utf-8");
        expect(content.toString()).toBe(source);
    });
});
