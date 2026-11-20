export const PAGE_ALL = -1

export const pageOffset = (page: number, limit: number) => (page - 1) * limit

export type PaginationAttributes = {
    total: number
    page: number
    limit: number
    totalPage: number
}

export const getPagination = (page: number, limit: number, total: number) => {
    if (page === PAGE_ALL) {
        const totalPage = Number(total > 0)

        return {
            totalPage,
            attributes: {
                total,
                page,
                limit: total,
                totalPage,
            },
        }
    }

    const totalPage = Math.ceil(total / limit)

    return {
        totalPage,
        attributes: {
            total,
            page,
            limit,
            totalPage,
        },
    }
}
