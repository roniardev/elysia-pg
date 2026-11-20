import type { Database } from "@/db/database"
import { makeAuthorizationRepositoryLayer } from "@/src/authorization/data/repository/authorization_repository_impl"

export const makeAuthorizationLayer = (database: Database) =>
    makeAuthorizationRepositoryLayer(database)
