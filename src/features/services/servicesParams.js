const SORT_PRESETS = {
  newest: { sort: "createdAt", order: "desc" },
  price_asc: { sort: "price", order: "asc" },
  price_desc: { sort: "price", order: "desc" },
  duration_asc: { sort: "duration", order: "asc" },
};

/**
 * Converts UI filter state into backend query parameters for GET /api/v1/services.
 * Note: backend minPrice/maxPrice expect integer minor units.
 */
export function buildPublicServicesParams({
  search = "",
  category = "",
  providerId = "",
  minPriceBdt = "",
  maxPriceBdt = "",
  area = "",
  sortBy = "newest",
  page = 1,
  limit = 8,
} = {}) {
  const params = {};

  const trimmedSearch = String(search || "").trim();
  if (trimmedSearch) {
    params.search = trimmedSearch;
  }

  const trimmedCategory = String(category || "").trim();
  if (trimmedCategory) {
    params.category = trimmedCategory;
  }

  const trimmedProviderId = String(providerId || "").trim();
  if (trimmedProviderId) {
    params.providerId = trimmedProviderId;
  }

  const trimmedArea = String(area || "").trim();
  if (trimmedArea) {
    params.area = trimmedArea;
  }

  if (minPriceBdt !== "" && minPriceBdt !== null && minPriceBdt !== undefined) {
    const parsedMin = Number(minPriceBdt);
    if (Number.isFinite(parsedMin) && parsedMin >= 0) {
      params.minPrice = Math.round(parsedMin * 100);
    }
  }

  if (maxPriceBdt !== "" && maxPriceBdt !== null && maxPriceBdt !== undefined) {
    const parsedMax = Number(maxPriceBdt);
    if (Number.isFinite(parsedMax) && parsedMax > 0) {
      params.maxPrice = Math.round(parsedMax * 100);
    }
  }

  const sortConfig = SORT_PRESETS[sortBy] || SORT_PRESETS.newest;
  params.sort = sortConfig.sort;
  params.order = sortConfig.order;

  params.page = Math.max(1, Number(page) || 1);
  params.limit = Math.min(100, Math.max(1, Number(limit) || 8));

  return params;
}

