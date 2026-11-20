import { Effect } from "effect"

import {
    type ApplicationRequirements,
    runApplicationEffect,
} from "@/app/runtime"
import type { SuccessMessage } from "@/common/enum/response-message"
import { toApplicationErrorResponse } from "@/src/general/delivery/application_error_response"
import type { ApplicationError } from "@/src/general/domain/application_error"

export const runService = async <
    Data,
    Requirements extends ApplicationRequirements,
>(
    effect: Effect.Effect<Data, ApplicationError, Requirements>,
    options: {
        set: { status?: number | string }
        success: {
            message: SuccessMessage
            status: number
            data?: (
                data: Data,
            ) => Record<string, unknown> | Record<string, unknown>[] | null
            attributes?: (data: Data) => Record<string, unknown>
        }
    },
) => {
    const { set, success } = options
    const result = await runApplicationEffect(Effect.result(effect))

    if (result._tag === "Failure") {
        const response = toApplicationErrorResponse(result.failure)

        set.status = response.status

        return {
            status: false,
            message: response.message,
        }
    }

    set.status = success.status

    return {
        status: true,
        message: success.message,
        data: success.data?.(result.success),
        ...success.attributes?.(result.success),
    }
}
