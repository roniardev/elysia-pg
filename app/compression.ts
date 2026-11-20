import { Elysia } from "elysia"
import {
    brotliCompressSync,
    deflateSync,
    gzipSync,
} from "node:zlib"

const DEFAULT_ENCODINGS = ["br", "gzip", "deflate"] as const

type Encoding = (typeof DEFAULT_ENCODINGS)[number]

const COMPRESSIBLE_TYPES =
    /^text\/(?!event-stream)|(?:\+|\/)json(?:;|$)|(?:\+|\/)text(?:;|$)|(?:\+|\/)xml(?:;|$)|octet-stream(?:;|$)/u

const THRESHOLD = 1024
const CACHE_TTL = 24 * 60 * 60 * 1000
const CACHE_LIMIT = 1000

const cache = new Map<string, { data: Buffer; expiresAt: number }>()

const compressBuffer = (encoding: Encoding, buffer: Buffer): Buffer => {
    if (encoding === "br") {
        return brotliCompressSync(buffer)
    }
    if (encoding === "gzip") {
        return gzipSync(buffer)
    }
    return deflateSync(buffer)
}

const evictOldest = () => {
    const oldest = cache.keys().next().value

    if (oldest === undefined) {
        return
    }

    cache.delete(oldest)
}

const getOrCompress = (encoding: Encoding, buffer: Buffer): Buffer => {
    const key = `${encoding}:${buffer.length}:${Bun.hash(buffer)}`
    const hit = cache.get(key)
    if (hit && hit.expiresAt > Date.now()) {
        return hit.data
    }
    if (cache.size >= CACHE_LIMIT) {
        evictOldest()
    }
    const compressed = compressBuffer(encoding, buffer)
    cache.set(key, { data: compressed, expiresAt: Date.now() + CACHE_TTL })
    return compressed
}

const responseInit = (set: {
    status?: unknown
    headers?: Record<string, unknown>
}): ResponseInit => {
    const init: {
        status?: number
        headers?: ResponseInit["headers"]
    } = {}
    if (typeof set.status === "number") {
        init.status = set.status
    }
    if (set.headers) {
        init.headers = set.headers as ResponseInit["headers"]
    }
    return init
}

const toResponse = (
    value: unknown,
    set: { status?: unknown; headers?: Record<string, unknown> },
): Response | undefined => {
    if (value instanceof Response) {
        return value
    }
    if (value === null || value === undefined) {
        return new Response(null, responseInit(set))
    }
    if (typeof value === "string") {
        const headers = { "content-type": "text/plain", ...set.headers }
        return new Response(value, { ...responseInit(set), headers })
    }
    if (typeof value === "number" || typeof value === "boolean") {
        return new Response(String(value), responseInit(set))
    }
    if (typeof value !== "object") {
        return undefined
    }
    const candidate = value as { next?: unknown }
    if (typeof candidate.next === "function") {
        return undefined
    }
    return Response.json(value, responseInit(set))
}

const appendVary = (
    set: { headers: Record<string, unknown> },
    encoding: Encoding,
): void => {
    const current = set.headers.Vary ?? set.headers.vary
    if (!current) {
        set.headers.Vary = "accept-encoding"
        return
    }
    const values = String(current)
        .split(",")
        .map((item) => item.trim().toLowerCase())
    if (values.includes("*")) {
        return
    }
    values.push("accept-encoding")
    set.headers.Vary = [...new Set(values)].join(", ")
}

export const compression = () =>
    new Elysia({ name: "app-compression" }).mapResponse(
        "global",
        async ({ responseValue, set, headers }) => {
            const acceptEncodings =
                headers?.["accept-encoding"]?.split(", ") ?? []
            const encoding = DEFAULT_ENCODINGS.find((candidate) =>
                acceptEncodings.includes(candidate),
            )
            if (!encoding) {
                return
            }
            const response = toResponse(await responseValue, set)
            if (!response || !response.body) {
                return
            }
            const buffer = Buffer.from(await response.arrayBuffer())
            if (buffer.byteLength < THRESHOLD) {
                return
            }
            const contentType =
                response.headers.get("content-type") ?? "text/plain"
            if (!COMPRESSIBLE_TYPES.test(contentType)) {
                return
            }
            const compressed = getOrCompress(encoding, buffer)
            appendVary(set, encoding)
            set.headers["Content-Encoding"] = encoding
            return new Response(compressed, {
                headers: {
                    "Content-Type": contentType,
                },
            })
        },
    )
