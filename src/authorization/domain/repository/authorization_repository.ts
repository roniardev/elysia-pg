import { Context, Data, type Effect } from "effect"

import type {
    PermissionGrant,
    PermissionName,
} from "@/src/authorization/domain/entity/authorization"
import type { UserId } from "@/src/general/domain/entity_id"

export class AuthorizationRepositoryError extends Data.TaggedError(
    "AuthorizationRepositoryError",
)<{
        cause: unknown
        operation:
            | "getActiveAuthorizationUser"
            | "getPermissionGrant"
    }> {}

export type AuthorizationRepositoryService = {
    getActiveAuthorizationUser: (
        userId: UserId,
    ) => Effect.Effect<boolean, AuthorizationRepositoryError>
    getPermissionGrant: (
        userId: UserId,
        permission: PermissionName,
    ) => Effect.Effect<PermissionGrant | null, AuthorizationRepositoryError>
}

export const AuthorizationRepository =
    Context.Service<AuthorizationRepositoryService>(
        "AuthorizationRepository",
    )
