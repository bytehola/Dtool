import * as forge from "node-forge"
import {beforeAll, describe, expect, it} from "vitest"
import {decryptRsa, encryptRsa} from "./util"

describe("rsa encryption", () => {
    let publicKey = ""
    let privateKey = ""

    beforeAll(() => {
        const keypair = forge.pki.rsa.generateKeyPair({bits: 1024, e: 0x10001})
        publicKey = forge.pki.publicKeyToPem(keypair.publicKey)
        privateKey = forge.pki.privateKeyToPem(keypair.privateKey)
    })

    it.each(["RSA", "RSAOAEP"] as const)("roundtrips UTF-8 text with %s", algorithm => {
        const ciphertext = encryptRsa("hello 世界", publicKey, algorithm)
        expect(decryptRsa(ciphertext, privateKey, algorithm)).toBe("hello 世界")
    })

    it("returns base64 ciphertext", () => {
        expect(encryptRsa("hello", publicKey, "RSA")).toMatch(/^[a-z0-9+/]+={0,2}$/i)
    })
})
