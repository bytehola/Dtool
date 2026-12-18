import {describe, expect, it} from "vitest";
import {Option, transform} from "./index";

describe("json to object branding", () => {
    it("uses Dtool as the PHP namespace default", () => {
        expect(new Option("PHP").option.PHP.namespace).toBe("Dtool");
    });

    it("uses Dtool as the protobuf root message", async () => {
        const options = new Option("ProtoBuf").option.ProtoBuf;
        await expect(transform("ProtoBuf", '{"id":1}', options))
            .resolves.toContain("message Dtool {");
    });
});
