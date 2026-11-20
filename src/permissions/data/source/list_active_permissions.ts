import { and, asc, desc, isNull, like, type SQL } from "drizzle-orm"

import type { Database } from "@/db/database"
import { permissions } from "@/db/schema"
import type { PermissionListQuery } from "@/src/permissions/domain/entity/permission"
import { PAGE_ALL, pageOffset } from "@/utils/pagination"

export const buildPermissionWhere = (search?: string): SQL | undefined => {
    const conditions = [isNull(permissions.deletedAt)]

    if (search) {
        conditions.push(like(permissions.name, `%${search}%`))
    }

    return and(...conditions)
}

export const getListActivePermissions = (
    database: Database,
    param: PermissionListQuery,
) => {
    let orderBy = desc(permissions.createdAt)

    if (param.sort === "asc") {
        orderBy = asc(permissions.createdAt)
    }

    const query = {
        where: buildPermissionWhere(param.search),
        orderBy,
    }

    if (param.page === PAGE_ALL) {
        return database.query.permissions.findMany(query)
    }

    return database.query.permissions.findMany({
        ...query,
        limit: param.limit,
        offset: pageOffset(param.page, param.limit),
    })
}
