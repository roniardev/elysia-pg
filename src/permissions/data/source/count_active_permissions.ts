import type { Database } from "@/db/database"
import { permissions } from "@/db/schema"
import { buildPermissionWhere } from "@/src/permissions/data/source/list_active_permissions"

export const getCountActivePermissions = (
    database: Database,
    search?: string,
) => database.$count(permissions, buildPermissionWhere(search))
