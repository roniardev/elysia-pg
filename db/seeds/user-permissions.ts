import { PostPermission, UserPermission } from "@/common/enum/permissions"
import * as schema from "@/db/schema"
import { permissionsSeedData } from "@/db/seeds/permission"
import type { SeedDatabase } from "@/db/seeds/seed_database"
import { userSeedRefs } from "@/db/seeds/user"

type UserPermissionAssignmentSeed = {
    id: string
    permissionName: string
    userEmail: string
}

export const userPermissionAssignmentsSeed: UserPermissionAssignmentSeed[] = [
    // Member post permissions
    {
        id: "01JMBB83W2ZN2W8VVVG8BF0B3J",
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.CREATE_POST,
    },
    {
        id: "01JMBB83W4J137JNASFYT4JK6J",
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.UPDATE_POST,
    },
    {
        id: "01JMBB83W45SGCQ1Q2NQEP4NMJ",
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.DELETE_POST,
    },
    {
        id: "01JMBB83W4N4RMXV3Y1FX8KBM7",
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.READ_ALL_POST,
    },
    {
        id: "01JMBB83W4S9N05NNXBA9MZ7DH",
        userEmail: userSeedRefs.member.email,
        permissionName: PostPermission.READ_POST,
    },
    // Admin user permissions
    {
        id: "01JMBB83W44VF2K1HQFWSH5MT8",
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.CREATE_USER,
    },
    {
        id: "01JMBB83W4X0QSFF1E42Q89KF3",
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.READ_USER,
    },
    {
        id: "01JMBB83W4YWY1TQ6PG01PFVFS",
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.READ_ALL_USER,
    },
    {
        id: "01JMBB83W4P4TKKBDFZJRVCN6S",
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.UPDATE_USER,
    },
    {
        id: "01JMBB83W4YCEGCAZCPKKJ175T",
        userEmail: userSeedRefs.admin.email,
        permissionName: UserPermission.DELETE_USER,
    },
    // Admin post permissions
    {
        id: "01JMBB83W47CH6DEKDETP0G3HC",
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.UPDATE_POST,
    },
    {
        id: "01JMBB83W4NT41F415RV7W7DHB",
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.DELETE_POST,
    },
    {
        id: "01JMBB83W4T1Q2NMZWKQ704YCZ",
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.READ_ALL_POST,
    },
    {
        id: "01JMBB83W46SYQFD3BS4TGD1CW",
        userEmail: userSeedRefs.admin.email,
        permissionName: PostPermission.READ_POST,
    },
]

const permissionIdByName = new Map(
    permissionsSeedData.map((permission) => [permission.name, permission.id]),
)
const userIdByEmail = new Map<string, string>(
    Object.values(userSeedRefs).map((user) => [user.email, user.id]),
)

const requireSeedId = (value: string | undefined, key: string) => {
    if (!value) {
        throw new Error(`Seed lookup failed for ${key}`)
    }

    return value
}

export const findUserPermissionSeedId = (
    userEmail: string,
    permissionName: string,
) =>
    userPermissionAssignmentsSeed.find(
        (assignment) =>
            assignment.userEmail === userEmail &&
            assignment.permissionName === permissionName,
    )?.id

export async function runUserPermissionsSeed(database: SeedDatabase) {
    const start = Date.now()
    const data: (typeof schema.userPermissions.$inferInsert)[] =
        userPermissionAssignmentsSeed.map((assignment) => ({
            id: assignment.id,
            userId: requireSeedId(
                userIdByEmail.get(assignment.userEmail),
                `user ${assignment.userEmail}`,
            ),
            permissionId: requireSeedId(
                permissionIdByName.get(assignment.permissionName),
                `permission ${assignment.permissionName}`,
            ),
        }))

    await database
        .insert(schema.userPermissions)
        .values(data)
        .onConflictDoNothing()
    console.log(
        `✅ User permissions seeding completed in ${Date.now() - start}ms`,
    )
}
