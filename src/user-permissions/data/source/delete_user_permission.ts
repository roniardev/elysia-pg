import { eq } from "drizzle-orm"

import type { Database } from "@/db/database"
import { userPermissions } from "@/db/schema/user-permissions"
import type { Locks } from "@/utils/services/lock-manager"

export const deleteUserPermission = (
    database: Database,
    locks: Locks,
    id: string,
) => locks.createLock(`${id}:delete-user-permission`).run(async () => {
    await database.delete(userPermissions).where(eq(userPermissions.id, id))
})
