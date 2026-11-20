import { Effect } from "effect"

import type {
    AuthorizationRequest,
} from "@/src/authorization/domain/entity/authorization"
import { AuthorizationRepository } from "@/src/authorization/domain/repository/authorization_repository"
import {
    AuthSessionError,
    AuthSessionRepository,
} from "@/src/auth/domain/repository/auth_session_repository"
import {
    AuthTokenError,
    AuthTokens,
} from "@/src/auth/domain/repository/auth_token_service"
import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"

export const authorizeRequestUsecase = (request: AuthorizationRequest) =>
    Effect.gen(function* () {
        const tokens = yield* AuthTokens
        const sessions = yield* AuthSessionRepository
        const repository = yield* AuthorizationRepository

        const userId = yield* tokens.verify(request.accessToken, "access")
        const refreshToken = yield* sessions.getRefresh(userId)
        const storedAccessToken = yield* sessions.getAccess(userId)

        if (!refreshToken || storedAccessToken !== request.accessToken) {
            return yield* Effect.fail(
                applicationError(ApplicationErrorCode.UNAUTHORIZED),
            )
        }

        const activeUser = yield* repository.getActiveAuthorizationUser(userId)

        if (!activeUser) {
            return yield* Effect.fail(
                applicationError(ApplicationErrorCode.INVALID_USER),
            )
        }

        const grant = yield* repository.getPermissionGrant(
            userId,
            request.permission,
        )

        if (!grant) {
            return yield* Effect.fail(
                applicationError(ApplicationErrorCode.UNAUTHORIZED_PERMISSION),
            )
        }

        return {
            userId,
            scope: grant.scope,
        }
    }).pipe(
        Effect.catchTags({
            AuthSessionError: () =>
                Effect.fail(applicationError(ApplicationErrorCode.INTERNAL)),
            AuthTokenError: () =>
                Effect.fail(applicationError(ApplicationErrorCode.UNAUTHORIZED)),
            AuthorizationRepositoryError: () =>
                Effect.fail(applicationError(ApplicationErrorCode.INTERNAL)),
        }),
    )
