import { t } from "elysia"

import {
    PermissionId,
    PostId,
    UserId,
    UserPermissionId,
} from "@/src/general/domain/entity_id"
import { ULID_PATTERN } from "@/utils/ulid"

const ulidSchema = t.String({ pattern: ULID_PATTERN })

const entityIdSchema = <T extends string>(decode: (value: string) => T) =>
    t.Codec(ulidSchema)
        .Decode(decode)
        .Encode((value) => value)

export const userIdSchema = entityIdSchema(UserId)
export const postIdSchema = entityIdSchema(PostId)
export const permissionIdSchema = entityIdSchema(PermissionId)
export const userPermissionIdSchema = entityIdSchema(UserPermissionId)
