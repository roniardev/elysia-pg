import { eq } from "drizzle-orm"

import type { Database } from "@/db/database"
import { posts } from "@/db/schema"
import type { UpdatePostParam } from "@/src/posts/domain/entity/post"
import type { PostId } from "@/src/general/domain/entity_id"
import type { Locks } from "@/utils/services/lock-manager"

export const updatePost = (
    database: Database,
    locks: Locks,
    id: PostId,
    param: UpdatePostParam,
) => locks.createLock(`${id}:update-post`).run(async () => {
    await database
        .update(posts)
        .set({
            ...param,
            updatedAt: new Date(),
        })
        .where(eq(posts.id, id))

    return database.query.posts.findFirst({
        where: (table, { eq: eqField }) => eqField(table.id, id),
    })
})
