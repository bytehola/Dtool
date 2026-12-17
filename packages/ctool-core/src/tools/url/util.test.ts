import {describe, expect, it} from "vitest";
import {decodeUrlComponent} from "./util";

describe("url component decoding", () => {
    it("preserves plus signs in base64 input", () => {
        const encoded = "MEUCIHmb1JCUTvZX9jrmx1ObAdpxjr2J82iaNtf1Jzaov0lhAiEAg3n9Y46toQ53juf/1+w2vhZaeMyCCms4ZBRtP+j/ZYs=";

        expect(decodeUrlComponent(encoded)).toBe(encoded);
    });

    it("decodes percent-encoded text without treating plus as a space", () => {
        expect(decodeUrlComponent("a+b%20c%2Bd")).toBe("a+b c+d");
    });

    it("decodes multi-byte UTF-8 text", () => {
        expect(decodeUrlComponent("%E4%B8%AD%E6%96%87")).toBe("中文");
    });
});
