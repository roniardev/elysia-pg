import { describe, expect, test } from "bun:test"
import { Effect } from "effect"

import { UserPermission } from "@/common/enum/permissions"
import type { db } from "@/db"
import {
    AuthSessionError,
    AuthSessionRepository,
    type AuthSessionRepositoryService,
} from "@/src/auth/domain/repository/auth_session_repository"
import {
    AuthTokenError,
    AuthTokens,
    type AuthTokenService,
} from "@/src/auth/domain/repository/auth_token_service"
import { getUserPermissionGrant } from "@/src/authorization/data/source/find_user_permission_grant"
import {
    AuthorizationRepository,
    type AuthorizationRepositoryService,
} from "@/src/authorization/domain/repository/authorization_repository"
import { authorizeRequestUsecase } from "@/src/authorization/domain/usecase/authorize_request_usecase"
import { ApplicationErrorCode } from "@/src/general/domain/application_error"
import { UserId } from "@/src/general/domain/entity_id"

const userId = UserId("01ARZ3NDEKTSV4RRFFQ69G5FAV")

const request = {
    accessToken: "access-token",
    permission: UserPermission.READ_USER,
}

const tokens: AuthTokenService = {
    sign: () => Effect.succeed("signed-token"),
    verify: () => Effect.succeed(userId),
}

const sessions: AuthSessionRepositoryService = {
    delete: () => Effect.succeed(true),
    getAccess: () => Effect.succeed("access-token"),
    getRefresh: () => Effect.succeed("refresh-token"),
    store: () => Effect.succeed(true),
}

const repository: AuthorizationRepositoryService = {
    getActiveAuthorizationUser: () => Effect.succeed(true),
    getPermissionGrant: () => Effect.succeed({ scope: "personal" }),
}

const provideServices = (
    overrides: {
        repository?: Partial<AuthorizationRepositoryService>
        sessions?: Partial<AuthSessionRepositoryService>
        tokens?: Partial<AuthTokenService>
    } = {},
) =>
    <A, E, R>(effect: Effect.Effect<A, E, R>) =>
        effect.pipe(
            Effect.provideService(AuthTokens, {
                ...tokens,
                ...overrides.tokens,
            }),
            Effect.provideService(AuthSessionRepository, {
                ...sessions,
                ...overrides.sessions,
            }),
            Effect.provideService(AuthorizationRepository, {
                ...repository,
                ...overrides.repository,
            }),
        )

describe("Authorize request", () => {
    test("returns the authenticated user and granted scope", async () => {
        const result = await provideServices()(
            authorizeRequestUsecase(request),
        ).pipe(Effect.runPromise)

        expect(result).toEqual({
            userId,
            scope: "personal",
        })
    })

    test("rejects an invalid token before checking the session", async () => {
        let sessionChecked = false
        const result = await provideServices({
            tokens: {
                verify: () => Effect.fail(new AuthTokenError({ cause: new Error("bad") })),
            },
            sessions: {
                getRefresh: () => Effect.sync(() => {
                    sessionChecked = true
                    return "refresh-token"
                }),
            },
        })(authorizeRequestUsecase(request)).pipe(
            Effect.result,
            Effect.runPromise,
        )

        expect(result._tag).toBe("Failure")
        expect(sessionChecked).toBe(false)
        if (result._tag === "Failure") {
            expect(result.failure.code).toBe(ApplicationErrorCode.UNAUTHORIZED)
        }
    })

    test("rejects when the stored session does not match the token", async () => {
        const result = await provideServices({
            sessions: {
                getAccess: () => Effect.succeed("other-token"),
            },
        })(authorizeRequestUsecase(request)).pipe(
            Effect.result,
            Effect.runPromise,
        )

        expect(result._tag).toBe("Failure")
        if (result._tag === "Failure") {
            expect(result.failure.code).toBe(ApplicationErrorCode.UNAUTHORIZED)
        }
    })

    test("maps session repository failures to internal errors", async () => {
        const result = await provideServices({
            sessions: {
                getRefresh: () =>
                    Effect.fail(
                        new AuthSessionError({
                            cause: new Error("redis down"),
                            operation: "getRefresh",
                        }),
                    ),
            },
        })(authorizeRequestUsecase(request)).pipe(
            Effect.result,
            Effect.runPromise,
        )

        expect(result._tag).toBe("Failure")
        if (result._tag === "Failure") {
            expect(result.failure.code).toBe(ApplicationErrorCode.INTERNAL)
        }
    })

    test("distinguishes an invalid user from a missing grant", async () => {
        const invalidUser = await provideServices({
            repository: {
                getActiveAuthorizationUser: () => Effect.succeed(false),
            },
        })(authorizeRequestUsecase(request)).pipe(
            Effect.result,
            Effect.runPromise,
        )
        const missingGrant = await provideServices({
            repository: {
                getPermissionGrant: () => Effect.succeed(null),
            },
        })(authorizeRequestUsecase(request)).pipe(
            Effect.result,
            Effect.runPromise,
        )

        if (invalidUser._tag === "Failure") {
            expect(invalidUser.failure.code).toBe(
                ApplicationErrorCode.INVALID_USER,
            )
        }
        if (missingGrant._tag === "Failure") {
            expect(missingGrant.failure.code).toBe(
                ApplicationErrorCode.UNAUTHORIZED_PERMISSION,
            )
        }
    })

    test("resolves the grant through the permission row", async () => {
        const database = {
            query: {
                permissions: {
                    findFirst: async () => ({ id: "permission-read-user" }),
                },
                userPermissions: {
                    findFirst: async () => ({
                        id: "requested-grant",
                        scopeUserPermissions: [{
                            scope: { name: "personal" },
                        }],
                    }),
                },
            },
        } as unknown as typeof db

        const grant = await getUserPermissionGrant(
            database,
            userId,
            UserPermission.READ_USER,
        )

        expect(grant).toEqual({
            id: "requested-grant",
            scope: "personal",
        })
    })

    test("returns null when the permission or grant is missing", async () => {
        const missingPermission = {
            query: {
                permissions: {
                    findFirst: async () => null,
                },
            },
        } as unknown as typeof db
        const missingGrant = {
            query: {
                permissions: {
                    findFirst: async () => ({ id: "permission-read-user" }),
                },
                userPermissions: {
                    findFirst: async () => null,
                },
            },
        } as unknown as typeof db

        const noPermission = await getUserPermissionGrant(
            missingPermission,
            userId,
            UserPermission.READ_USER,
        )
        const noGrant = await getUserPermissionGrant(
            missingGrant,
            userId,
            UserPermission.READ_USER,
        )

        expect(noPermission).toBeNull()
        expect(noGrant).toBeNull()
    })
})
