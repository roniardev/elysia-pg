import { sql } from "drizzle-orm"

import type { Database } from "@/db/database"

export const getActiveUserByEmail = async (
    database: Database,
    email: string,
) => {
    const user = await database.query.users.findFirst({
        where: (table, { and, isNull }) =>
            and(
                sql`lower(${table.email}) = lower(${email})`,
                isNull(table.deletedAt),
            ),
        with: {
            permissions: true,
        },
    })

    return user ?? null
}
