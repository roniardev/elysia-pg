import * as crypto from "node:crypto"

import { config } from "@/app/config"

const IV_BYTES = 16
const SALT_BYTES = 64
const AUTH_TAG_BYTES = 16
const KEY_BYTES = 32
const PBKDF2_ITERATIONS = 2145
const PBKDF2_DIGEST = "sha512"
const CIPHER_ALGORITHM = "aes-256-gcm"

const deriveKey = (salt: crypto.BinaryLike) =>
    crypto.pbkdf2Sync(
        config.SECRET_KEY,
        salt,
        PBKDF2_ITERATIONS,
        KEY_BYTES,
        PBKDF2_DIGEST,
    )

export const encrypt = (text: string): string => {
    if (!text) throw new Error("Error encryption")

    const iv = crypto.randomBytes(IV_BYTES)
    const salt = crypto.randomBytes(SALT_BYTES)
    const key = deriveKey(salt)
    const cipher = crypto.createCipheriv(CIPHER_ALGORITHM, key, iv)
    const encrypted = Buffer.concat([
        cipher.update(text, "utf8"),
        cipher.final(),
    ])
    const authTag = cipher.getAuthTag()

    return Buffer.concat([salt, iv, authTag, encrypted]).toString("base64")
}

export const decrypt = (encryptedText: string): string => {
    if (!encryptedText) throw new Error("Error decryption")

    const base64 = Buffer.from(encryptedText, "base64")
    const salt = base64.subarray(0, SALT_BYTES)
    const iv = base64.subarray(SALT_BYTES, SALT_BYTES + IV_BYTES)
    const authTag = base64.subarray(
        SALT_BYTES + IV_BYTES,
        SALT_BYTES + IV_BYTES + AUTH_TAG_BYTES,
    )
    const text = base64.subarray(SALT_BYTES + IV_BYTES + AUTH_TAG_BYTES)
    const key = deriveKey(salt)
    const decipher = crypto.createDecipheriv(CIPHER_ALGORITHM, key, iv)
    decipher.setAuthTag(authTag)

    return Buffer.concat([
        decipher.update(text),
        decipher.final(),
    ]).toString("utf8")
}
