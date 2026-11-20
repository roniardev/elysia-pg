import { Elysia, t } from "elysia"

import { permissionIdSchema } from "@/src/general/delivery/entity_id_schema"
import { searchablePaginationQueryFields } from "@/src/general/delivery/pagination_query"

export const createPermissionModel = new Elysia().model({
    createPermissionModel: t.Object({
        name: t.String(),
        description: t.Optional(t.String()),
    }),
})

export const getListPermissionModel = new Elysia().model({
    getListPermissionModel: t.Object(searchablePaginationQueryFields),
})

export const updatePermissionModel = new Elysia().model({
    updatePermissionModel: t.Object({
        name: t.Optional(t.String()),
        description: t.Optional(t.String()),
    }),
})

export const deletePermissionModel = new Elysia().model({
    deletePermissionModel: t.Object({
        id: permissionIdSchema,
    }),
})

export const getPermissionModel = new Elysia().model({
    getPermissionModel: t.Object({
        id: permissionIdSchema,
    }),
})
