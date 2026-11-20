import { Effect } from "effect"

import {
    applicationError,
    ApplicationErrorCode,
} from "@/src/general/domain/application_error"

export const internalAuthError = () =>
    Effect.fail(applicationError(ApplicationErrorCode.INTERNAL))
