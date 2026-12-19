import forge from "node-forge"

export type RsaCipherAlgorithm = "RSA" | "RSAOAEP"

const getScheme = (algorithm: RsaCipherAlgorithm): "RSAES-PKCS1-V1_5" | "RSA-OAEP" => {
    return algorithm === "RSAOAEP" ? "RSA-OAEP" : "RSAES-PKCS1-V1_5"
}

export const encryptRsa = (text: string, publicKeyPem: string, algorithm: RsaCipherAlgorithm): string => {
    const publicKey = forge.pki.publicKeyFromPem(publicKeyPem)
    const encrypted = publicKey.encrypt(forge.util.encodeUtf8(text), getScheme(algorithm))
    return forge.util.encode64(encrypted)
}

export const decryptRsa = (ciphertextBase64: string, privateKeyPem: string, algorithm: RsaCipherAlgorithm): string => {
    const privateKey = forge.pki.privateKeyFromPem(privateKeyPem)
    const decrypted = privateKey.decrypt(forge.util.decode64(ciphertextBase64), getScheme(algorithm))
    return forge.util.decodeUtf8(decrypted)
}
