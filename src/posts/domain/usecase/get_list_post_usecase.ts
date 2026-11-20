import { Effect } from "effect"

import type { AuthorizationScope } from "@/src/authorization/domain/entity/authorization"
import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"
import { assertPage, paginate } from "@/src/general/domain/pagination"
import type { UserId } from "@/src/general/domain/entity_id"
import type { PostListQuery } from "@/src/posts/domain/entity/post"
import { PostRepository } from "@/src/posts/domain/repository/post_repository"

export const getListPostUsecase = (
    param: PostListQuery,
    userId: UserId,
    scope: AuthorizationScope | null,
) =>
    Effect.gen(function* () {
        yield* assertPage(param.page)

        const repository = yield* PostRepository
        const postScope = { scope, userId }
        const data = yield* repository.getListPost(param, postScope)
        const total = yield* repository.getPostCount(param, postScope)
        const attributes = yield* paginate(param.page, param.limit, total)

        return { data, attributes }
    }).pipe(
        Effect.catchTag("PostRepositoryError", () =>
            Effect.fail(
                applicationError(ApplicationErrorCode.FAILED_TO_READ_POST),
            ),
        ),
    )
