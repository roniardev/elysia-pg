import { Scope } from "@/common/enum/scopes"
import type { AuthorizationScope } from "@/src/authorization/domain/entity/authorization"

const authorizationScopes = new Set<string>(Object.values(Scope))

export const toAuthorizationScope = (
    value: string | null,
): AuthorizationScope | null => {
    if (value === null) {
        return null
    }

    if (!authorizationScopes.has(value)) {
        throw new Error(`Unknown authorization scope: ${value}`)
    }

    return value as AuthorizationScope
}
