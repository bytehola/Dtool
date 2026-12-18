import {describe, expect, it, vi} from "vitest";
import convert from "./radix";

vi.mock("@/i18n", () => ({
    $t: (key: string, values: unknown[] = []) => `${key}:${values.join(":")}`,
}));

describe("radix conversion", () => {
    it("converts decimal values across common bases", () => {
        expect(convert("145", 10, 2)).toBe("10010001");
        expect(convert("145", 10, 8)).toBe("221");
        expect(convert("145", 10, 16)).toBe("91");
    });

    it("accepts uppercase hexadecimal digits", () => {
        expect(convert("FF", 16, 10)).toBe("255");
    });

    it("rejects invalid source-base digits instead of returning NaN", () => {
        expect(() => convert("145", 2, 10)).toThrow();
    });
});
