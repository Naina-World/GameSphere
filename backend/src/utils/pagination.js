import ApiError from "./ApiError.js";

export function pagination(query = {}, defaults = {}) {
  const parse = (value, fallback) => {
    if (value === undefined || value === null || value === "") return fallback;
    if (!/^[0-9]+$/.test(String(value))) throw new ApiError(400, "Page and limit must be whole numbers");
    return Number(value);
  };
  const page = parse(query.page, 1);
  const limit = parse(query.limit, defaults.limit || 20);
  const maxLimit = defaults.maxLimit || 50;
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw new ApiError(400, "Page must be between 1 and 10000");
  if (!Number.isInteger(limit) || limit < 1 || limit > maxLimit) throw new ApiError(400, `Limit must be between 1 and ${maxLimit}`);
  return { page, limit, skip: (page - 1) * limit };
}

export function pageResult(items, total, page, limit, key = "items") {
  return { success: true, [key]: items, page, limit, total, pages: Math.ceil(total / limit), hasMore: page * limit < total };
}
