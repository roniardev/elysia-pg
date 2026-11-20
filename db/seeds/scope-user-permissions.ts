import { PostPermission, UserPermission } from "@/common/enum/permissions"
import { Scope } from "@/common/enum/scopes"
import * as schema from "@/db/schema"
import type { SeedDatabase } from "@/db/seeds/seed_database"
import { scopesSeedData } from "@/db/seeds/scope"
import { userSeedRefs } from "@/db/seeds/user"
import { findUserPermissionSeedId } from "@/db/seeds/user-permissions"

type ScopeUserPermissionSeed = {
    id: string
    permissionName: string
    scopeName: Scope
    userEmail: string
}

export const scopeUserPermissionsSeed: ScopeUserPermissionSeed[] = [
    // Member personal post permissions
    {
        id: "01JMBCCAN9ZN30D7B5NXK3HNG6",
        scopeName: Scope.PERSONAL,
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.CREATE_POST,
    },
    {
        id: "01JMBCCANAWM7PYBQC9C7MGXZB",
        scopeName: Scope.PERSONAL,
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.UPDATE_POST,
    },
    {
        id: "01JMBCCANACW0HCHWE09JGCJTZ",
        scopeName: Scope.PERSONAL,
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.DELETE_POST,
    },
    {
        id: "01JMBCCANAW98QJBH6YZD96FPG",
        scopeName: Scope.PERSONAL,
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.READ_ALL_POST,
    },
    {
        id: "01JMBCCANAVVB0S1214NN9E643",
        scopeName: Scope.PERSONAL,
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.READ_POST,
    },
    // Admin super-admin user permissions
    {
        id: "01JMBCCANAS9M2A63N2MEG4BMJ",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.CREATE_USER,
    },
    {
        id: "01JMBCCANARTAAXD2RDVZMQKZ6",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.READ_USER,
    },
    {
        id: "01JMBCCANAQJ0EC0C8F7G7JAP7",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.READ_ALL_USER,
    },
    {
        id: "01JMBCCANAQP967VKKHE467FJ3",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.UPDATE_USER,
    },
    {
        id: "01JMBCCANBASFBQXVDA6SBGRGD",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.DELETE_USER,
    },
    // Admin super-admin post permissions
    {
        id: "01JMBCCANBEW7ZZ26N7YCGQGVK",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.UPDATE_POST,
    },
    {
        id: "01JMBCCANB09NFWBYQP58KDE5V",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.DELETE_POST,
    },
    {
        id: "01JMBCCANB1D3JG6A8R7T1TSDA",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.READ_ALL_POST,
    },
    {
        id: "01JMBCCANBYVC2WCCE9VSZN02V",
        scopeName: Scope.SUPER_ADMIN,
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.READ_POST,
    },
]

const scopeIdByName = new Map(
    scopesSeedData.map((scope) => [scope.name, scope.id]),
)

const requireSeedId = (value: string | undefined, key: string) => {
    if (!value) {
        throw new Error(`Seed lookup failed for ${key}`)
    }

    return value
}

export async function runScopeUserPermissionsSeed(database: SeedDatabase) {
    const start = Date.now()
    const data: (typeof schema.scopeUserPermissions.$inferInsert)[] =
        scopeUserPermissionsSeed.map((assignment) => ({
            id: assignment.id,
            scopeId: requireSeedId(
                scopeIdByName.get(assignment.scopeName),
                `scope ${assignment.scopeName}`,
            ),
            userPermissionId: requireSeedId(
                findUserPermissionSeedId(
                    assignment.userEmail,
                    assignment.permissionName,
                ),
                `user permission ${assignment.userEmail} ${assignment.permissionName}`,
            ),
        }))

    await database
        .insert(schema.scopeUserPermissions)
        .values(data)
        .onConflictDoNothing()
    console.log(
        `✅ Scope user permissions seeding completed in ${Date.now() - start}ms`,
    )
}
