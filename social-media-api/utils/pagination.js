function positiveInteger(value, fallback) {
    if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return fallback;
    const number = Number(value);
    return number >= 1 ? Math.min(number, Number.MAX_SAFE_INTEGER) : fallback;
}

function pagination(query) {
    const limit = Math.min(positiveInteger(query.limit, 10), 50);
    const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / limit);
    const page = Math.min(positiveInteger(query.page, 1), maxPage);
    return { page, limit, skip: (page - 1) * limit };
}

module.exports = pagination;
