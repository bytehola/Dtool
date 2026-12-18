import {describe, expect, it, vi} from "vitest";
import Text from "@/helper/text";
import {bcc, crc, lrc, result} from "./util";

vi.mock("@/i18n", () => ({
    $t: (key: string, values: unknown[] = []) => `${key}:${values.join(":")}`,
}));

describe("data validation utilities", () => {
    it("matches the standard CRC16 Modbus byte order", async () => {
        const content = Text.fromHex("01 03 02 01 84");
        await expect(crc(content, "crc16modbus")).resolves.toBe(0xB9B7);
    });

    it("formats checksum values in common bases", () => {
        expect(result(0xB9B7, "hex")).toBe("b9b7");
        expect(result(255, "bin")).toBe("11111111");
        expect(result(255, "oct")).toBe("377");
        expect(result(255, "dec")).toBe("255");
    });

    it("calculates BCC and LRC checksums", () => {
        expect(bcc(Text.fromHex("01 02 03"))).toBe(0);
        expect(lrc(Text.fromHex("01 02 03"))).toBe(250);
    });
});
