import { Effect } from "effect"

import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"
import { assertPage, paginate } from "@/src/general/domain/pagination"
import {
    toUserPermissionResponse,
    type UserPermissionListQuery,
} from "@/src/user-permissions/domain/entity/user_permission"
import { UserPermissionRepository } from "@/src/user-permissions/domain/repository/user_permission_repository"

export const getListUserPermissionUsecase = (
    param: UserPermissionListQuery,
) =>
    Effect.gen(function* () {
        yield* assertPage(param.page)

        const repository = yield* UserPermissionRepository
        const list = yield* repository.getListUserPermissions(param)
        const total = yield* repository.getCountUserPermissions(param)
        const attributes = yield* paginate(param.page, param.limit, total)

        return {
            data: list.map(toUserPermissionResponse),
            attributes,
        }
    }).pipe(
        Effect.catchTag("UserPermissionRepositoryError", () =>
            Effect.fail(applicationError(ApplicationErrorCode.INTERNAL)),
        ),
    )
