import { Effect } from "effect"

import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"
import { assertPage, paginate } from "@/src/general/domain/pagination"
import type { PermissionListQuery } from "@/src/permissions/domain/entity/permission"
import { PermissionRepository } from "@/src/permissions/domain/repository/permission_repository"

export type ReadAllPermissionParam = PermissionListQuery

export const getListPermissionUsecase = (param: ReadAllPermissionParam) =>
    Effect.gen(function* () {
        yield* assertPage(param.page)

        const repository = yield* PermissionRepository
        const data = yield* repository.getListActivePermissions(param)
        const total = yield* repository.getCountActivePermissions(param.search)
        const attributes = yield* paginate(param.page, param.limit, total)

        return { data, attributes }
    }).pipe(
        Effect.catchTag("PermissionRepositoryError", () =>
            Effect.fail(
                applicationError(ApplicationErrorCode.INTERNAL),
            ),
        ),
    )
