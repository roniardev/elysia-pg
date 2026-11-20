import { t } from "elysia"

export const paginationQueryFields = {
    limit: t.Integer({ minimum: 1, maximum: 100 }),
    page: t.Integer({ minimum: -1 }),
}

export const searchablePaginationQueryFields = {
    ...paginationQueryFields,
    search: t.Optional(t.String({ maxLength: 255 })),
    sort: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
}
