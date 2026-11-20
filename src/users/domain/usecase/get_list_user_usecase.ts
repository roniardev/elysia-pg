import { Effect } from "effect"

import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"
import { assertPage, paginate } from "@/src/general/domain/pagination"
import { UserRepository } from "@/src/users/domain/repository/user_repository"

export type GetListUserParam = {
    page: number
    limit: number
}

export const getListUserUsecase = (param: GetListUserParam) =>
    Effect.gen(function* () {
        yield* assertPage(param.page)

        const repository = yield* UserRepository
        const total = yield* repository.getCountActiveUsers()
        const data = yield* repository.getListActiveUsers(param)
        const attributes = yield* paginate(
            param.page,
            param.limit,
            total,
        )

        return {
            data: data.map((user) => ({
                id: user.id,
                email: user.email,
                emailVerified: user.emailVerified,
                photo: user.photo,
                permissions: user.permissions,
                createdAt: user.createdAt.toISOString(),
                updatedAt: user.updatedAt?.toISOString() ?? null,
            })),
            attributes,
        }
    }).pipe(
        Effect.catchTag("UserRepositoryError", () =>
            Effect.fail(
                applicationError(ApplicationErrorCode.INTERNAL),
            ),
        ),
    )
