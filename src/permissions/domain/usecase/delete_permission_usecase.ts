import { Effect } from "effect"

import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"
import type { PermissionId } from "@/src/general/domain/entity_id"
import { PermissionRepository } from "@/src/permissions/domain/repository/permission_repository"

export const deletePermissionUsecase = (id: PermissionId) =>
    Effect.gen(function* () {
        const repository = yield* PermissionRepository
        const permission = yield* repository.getActivePermissionById(id)

        if (!permission) {
            return yield* Effect.fail(
                applicationError(ApplicationErrorCode.PERMISSION_NOT_FOUND),
            )
        }

        yield* repository.deletePermission(id)

        return permission
    }).pipe(
        Effect.catchTag("PermissionRepositoryError", () =>
            Effect.fail(
                applicationError(ApplicationErrorCode.INTERNAL),
            ),
        ),
    )
