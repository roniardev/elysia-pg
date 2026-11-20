import bearer from "@elysia/bearer"
import { Effect } from "effect"
import { Elysia } from "elysia"

import { runApplicationEffect } from "@/app/runtime"
import type {
    AuthorizationScope,
    PermissionName,
} from "@/src/authorization/domain/entity/authorization"
import { authorizeRequestUsecase } from "@/src/authorization/domain/usecase/authorize_request_usecase"
import { ErrorMessage } from "@/common/enum/response-message"
import { ResponseErrorStatus } from "@/common/enum/response-status"
import { toApplicationErrorResponse } from "@/src/general/delivery/application_error_response"
import type { UserId } from "@/src/general/domain/entity_id"

export type AuthContext = {
    scope: AuthorizationScope | null
    userId: UserId
}

type AuthedStore = {
    auth: AuthContext
}

export const readAuthStore = (store: object): AuthContext => {
    // Elysia 2 beta does not leak `.state()` through `.use()` callback types.
    const authedStore = store as AuthedStore
    return authedStore.auth
}

type PermissionGuardContext = {
    bearer?: string
    set: { status?: number | string }
    store: AuthedStore
}

export const requirePermission =
    (
        permission: PermissionName,
        options?: {
            scope?: boolean
        },
    ) =>
        <App extends Elysia>(app: App) =>
            app
                .use(bearer())
                .state("auth", {} as AuthContext)
                .guard({
                    beforeHandle: async ({
                        bearer: accessToken,
                        set,
                        store,
                    }: PermissionGuardContext) => {
                        if (!accessToken) {
                            set.status = ResponseErrorStatus.UNAUTHORIZED
                            return {
                                status: false,
                                message: ErrorMessage.UNAUTHORIZED,
                            }
                        }

                        const authorizationResult = await authorizeRequestUsecase({
                            accessToken,
                            permission,
                        }).pipe(
                            Effect.result,
                            runApplicationEffect,
                        )

                        if (authorizationResult._tag === "Failure") {
                            const response = toApplicationErrorResponse(
                                authorizationResult.failure,
                            )
                            set.status = response.status
                            return {
                                status: false,
                                message: response.message,
                            }
                        }

                        let scope: AuthorizationScope | null = null

                        if (options?.scope) {
                            scope = authorizationResult.success.scope
                        }

                        store.auth = {
                            userId: authorizationResult.success.userId,
                            scope,
                        }
                    },
                })
