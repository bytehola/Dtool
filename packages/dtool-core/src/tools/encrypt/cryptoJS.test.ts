import {Buffer} from "node:buffer";
import {describe, expect, it} from "vitest";
import {aes} from "./cryptoJS";

describe("encrypt/cryptoJS AES", () => {
    it("matches standard AES-128-CBC when key and iv are hexadecimal", () => {
        const input = '{"page":1,"_ts":1756371010560}';
        const inputBase64 = Buffer.from(input).toString("base64");
        const expectedHex = "b2b5e02b7b8f057b6c56709d8402c21bd1c848198534b3b54f0e506af188d9dd";
        const expectedBase64 = Buffer.from(expectedHex, "hex").toString("base64");
        const option = {
            key: "6a6f386a39774777253648627866466e",
            iv: "30313233343536373839414243444546",
            mode: "CBC",
            key_size: "128",
            padding: "Pkcs7",
            type: "advanced",
            key_format: "hex",
            iv_format: "hex",
        } as any;

        expect(aes.encrypt(inputBase64, option)).toBe(expectedBase64);
        expect(aes.decrypt(expectedBase64, option)).toBe(inputBase64);
    });
});
