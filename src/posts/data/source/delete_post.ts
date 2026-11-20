import { eq } from "drizzle-orm"

import type { Database } from "@/db/database"
import { posts } from "@/db/schema"
import type { PostId } from "@/src/general/domain/entity_id"
import type { Locks } from "@/utils/services/lock-manager"

export const deletePost = (
    database: Database,
    locks: Locks,
    id: PostId,
) => locks.createLock(`${id}:delete-post`).run(async () => {
    await database.delete(posts).where(eq(posts.id, id))
})
