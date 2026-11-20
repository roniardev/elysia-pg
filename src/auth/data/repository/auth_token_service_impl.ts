import { Effect, Layer } from "effect"
import { jwtVerify, SignJWT } from "jose"

import type { config } from "@/app/config"
import type { AuthTokenKind } from "@/src/auth/domain/entity/auth"
import {
    AuthTokenError,
    AuthTokens,
} from "@/src/auth/domain/repository/auth_token_service"
import { UserId } from "@/src/general/domain/entity_id"
import ExpiredTime from "@/utils/expired-time"
import { isUlid } from "@/utils/ulid"

type TokenConfiguration = {
    expiresIn: number | string
    secret: string
}

const tokenConfigurations = (
    configuration: typeof config,
): Record<AuthTokenKind, TokenConfiguration> => ({
    access: {
        expiresIn: ExpiredTime.getExpiredAccessToken(),
        secret: configuration.JWT_ACCESS_SECRET,
    },
    emailVerification: {
        expiresIn: "25m",
        secret: configuration.JWT_EMAIL_SECRET,
    },
    passwordReset: {
        expiresIn: "15m",
        secret: configuration.JWT_EMAIL_SECRET,
    },
    refresh: {
        expiresIn: ExpiredTime.getExpiredRefreshToken(),
        secret: configuration.JWT_REFRESH_SECRET,
    },
})

export const makeAuthTokenLayer = (configuration: typeof config) => {
    const tokens = tokenConfigurations(configuration)

    return Layer.succeed(AuthTokens, {
        sign: (userId, kind) => Effect.tryPromise({
            try: () =>
                new SignJWT({ id: userId })
                    .setProtectedHeader({ alg: "HS256" })
                    .setIssuedAt()
                    .setExpirationTime(tokens[kind].expiresIn)
                    .sign(new TextEncoder().encode(tokens[kind].secret)),
            catch: (cause) => new AuthTokenError({ cause }),
        }),
        verify: (token, kind) => Effect.tryPromise({
            try: async () => {
                const verified = await jwtVerify<{ id: string }>(
                    token,
                    new TextEncoder().encode(tokens[kind].secret),
                )
                if (!isUlid(verified.payload.id)) {
                    throw new Error("Token subject is not a ULID")
                }

                return UserId(verified.payload.id)
            },
            catch: (cause) => new AuthTokenError({ cause }),
        }),
    })
}
