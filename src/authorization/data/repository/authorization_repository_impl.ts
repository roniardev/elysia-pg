import { Effect, Layer } from "effect"

import type { Database } from "@/db/database"
import { toAuthorizationScope } from "@/src/authorization/data/model/authorization_model"
import { getActiveAuthorizationUser } from "@/src/authorization/data/source/find_active_authorization_user"
import { getUserPermissionGrant } from "@/src/authorization/data/source/find_user_permission_grant"
import {
    AuthorizationRepository,
    AuthorizationRepositoryError,
} from "@/src/authorization/domain/repository/authorization_repository"

const repositoryError =
    (operation: AuthorizationRepositoryError["operation"]) =>
        (cause: unknown) => new AuthorizationRepositoryError({ cause, operation })

export const makeAuthorizationRepositoryLayer = (database: Database) =>
    Layer.succeed(AuthorizationRepository, {
        getActiveAuthorizationUser: (userId) => Effect.tryPromise({
            try: async () => {
                const user = await getActiveAuthorizationUser(database, userId)
                return Boolean(user)
            },
            catch: repositoryError("getActiveAuthorizationUser"),
        }),
        getPermissionGrant: (userId, permission) => Effect.tryPromise({
            try: async () => {
                const grant = await getUserPermissionGrant(
                    database,
                    userId,
                    permission,
                )

                if (!grant) {
                    return null
                }

                return { scope: toAuthorizationScope(grant.scope) }
            },
            catch: repositoryError("getPermissionGrant"),
        }),
    })
