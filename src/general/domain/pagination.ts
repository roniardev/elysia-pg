import { Effect } from "effect"

import {
    applicationError,
    ApplicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"
import {
    getPagination,
    type PaginationAttributes,
} from "@/utils/pagination"

export const assertPage = (page: number) => {
    if (page !== 0) {
        return Effect.void
    }

    return Effect.fail(applicationError(ApplicationErrorCode.PAGE_INVALID))
}

export const paginate = (
    page: number,
    limit: number,
    total: number,
): Effect.Effect<PaginationAttributes, ApplicationError> => {
    const { attributes, totalPage } = getPagination(page, limit, total)

    if (page > totalPage && totalPage > 0) {
        return Effect.fail(
            applicationError(ApplicationErrorCode.PAGE_NOT_FOUND),
        )
    }

    return Effect.succeed(attributes)
}
