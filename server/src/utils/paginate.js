// Reusable pagination helper for list endpoints.
// Returns { data, pagination } matching the shape in API_ENDPOINTS.md.
//
// Usage:
//   const { data, pagination } = await paginate(Job, { page, limit, filter, sort });
async function paginate(Model, options = {}) {
  const {
    page = 1,
    limit = 8,
    filter = {},
    sort = { createdAt: -1 },
    select = null,
    populate = null,
  } = options;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 8);
  const skip = (pageNum - 1) * limitNum;

  let query = Model.find(filter).sort(sort).skip(skip).limit(limitNum);
  if (select) query = query.select(select);
  if (populate) query = query.populate(populate);

  const [data, totalItems] = await Promise.all([
    query.exec(),
    Model.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalItems / limitNum);

  const pagination = {
    currentPage: pageNum,
    totalPages,
    totalItems,
    limit: limitNum,
  };

  return { data, pagination };
}

module.exports = paginate;
