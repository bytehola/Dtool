import {afterAll, describe, expect, it, vi} from "vitest";

vi.stubGlobal("$t", (key: string) => key);
vi.stubGlobal("document", {
    body: {},
    querySelector: () => null,
});
vi.stubGlobal("window", {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
    getComputedStyle: () => ({}),
    innerHeight: 0,
});
vi.stubGlobal("navigator", {language: "en", userAgent: ""});
vi.stubGlobal("localStorage", {
    clear: vi.fn(),
    getItem: vi.fn(() => null),
    key: vi.fn(() => null),
    length: 0,
    removeItem: vi.fn(),
    setItem: vi.fn(),
});

const {convent} = await import("./util");

afterAll(() => vi.unstubAllGlobals());

describe("ascii/util", () => {
    it("preserves NUL and control bytes when converting binary to text", () => {
        const binary = "00010011 00000010 00000000 00000001 00100000 00000001 00110000 00000001 00000001 00110000";

        expect(convent(binary, "bin", "str"))
            .toBe("[DC3][STX][NUL][SOH] [SOH]0[SOH][SOH]0");
    });

    it("round-trips NUL and control bytes from text back to binary", () => {
        const text = "[DC3][STX][NUL][SOH] [SOH]0[SOH][SOH]0";
        const binary = "00010011 00000010 00000000 00000001 00100000 00000001 00110000 00000001 00000001 00110000";

        expect(convent(text, "str", "bin")).toBe(binary);
    });
});
