import type { Database } from "@/db/database"
import type { PermissionName } from "@/src/authorization/domain/entity/authorization"

export const getUserPermissionGrant = async (
    database: Database,
    userId: string,
    permission: PermissionName,
) => {
    const permissionRow = await database.query.permissions.findFirst({
        columns: {
            id: true,
        },
        where: (table, { and, eq, isNull }) =>
            and(eq(table.name, permission), isNull(table.deletedAt)),
    })

    if (!permissionRow) {
        return null
    }

    const grant = await database.query.userPermissions.findFirst({
        where: (table, { and, eq }) =>
            and(
                eq(table.userId, userId),
                eq(table.permissionId, permissionRow.id),
                eq(table.revoked, false),
            ),
        with: {
            scopeUserPermissions: {
                where: (table, { eq }) => eq(table.revoked, false),
                with: {
                    scope: true,
                },
            },
        },
    })

    if (!grant) {
        return null
    }

    const scope = grant.scopeUserPermissions
        .map((assignment) => assignment.scope)
        .find((candidate) => candidate && !candidate.deletedAt)

    return {
        id: grant.id,
        scope: scope?.name ?? null,
    }
}
