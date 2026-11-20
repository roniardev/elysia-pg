import { Elysia, t } from "elysia"

import { postIdSchema } from "@/src/general/delivery/entity_id_schema"
import { searchablePaginationQueryFields } from "@/src/general/delivery/pagination_query"

export const createPostModel = new Elysia().model({
    createPostModel: t.Object({
        title: t.String(),
        excerpt: t.String(),
        content: t.String(),
        status: t.Optional(
            t.Union([t.Literal("draft"), t.Literal("published")]),
        ),
        visibility: t.Optional(
            t.Union([t.Literal("public"), t.Literal("private")]),
        ),
        tags: t.Optional(t.String()),
    }),
})

export const getListPostModel = new Elysia().model({
    getListPostModel: t.Object(searchablePaginationQueryFields),
})

export const updatePostModel = new Elysia().model({
    updatePostModel: t.Object({
        title: t.Optional(t.String()),
        excerpt: t.Optional(t.String()),
        content: t.Optional(t.String()),
        status: t.Optional(
            t.Union([t.Literal("draft"), t.Literal("published")]),
        ),
        visibility: t.Optional(
            t.Union([t.Literal("public"), t.Literal("private")]),
        ),
        tags: t.Optional(t.String()),
    }),
})

export const deletePostModel = new Elysia().model({
    deletePostModel: t.Object({
        id: postIdSchema,
    }),
})

export const getPostModel = new Elysia().model({
    getPostModel: t.Object({
        id: postIdSchema,
    }),
})
