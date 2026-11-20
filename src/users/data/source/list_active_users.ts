import { and, isNull } from "drizzle-orm"

import type { Database } from "@/db/database"
import { users } from "@/db/schema"
import type { UserListQuery } from "@/src/users/domain/entity/user"
import { PAGE_ALL, pageOffset } from "@/utils/pagination"

export const getListActiveUsers = (
    database: Database,
    { limit, page }: UserListQuery,
) => {
    const query = {
        where: and(isNull(users.deletedAt)),
        with: {
            permissions: true,
        },
    } as const

    if (page === PAGE_ALL) {
        return database.query.users.findMany(query)
    }

    return database.query.users.findMany({
        ...query,
        limit,
        offset: pageOffset(page, limit),
    })
}
