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

/**
 * Converts a major currency string/number (e.g. "2500" or "2500.50")
 * into integer minor units using string parsing without floating-point math.
 */
export function majorToMinorUnits(value) {
  const raw = String(value ?? "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    return null;
  }

  const [wholePart, fracPart = ""] = raw.split(".");
  const paddedFrac = fracPart.padEnd(2, "0");
  const minor = Number(wholePart) * 100 + Number(paddedFrac);

  if (!Number.isSafeInteger(minor) || minor < 0) {
    return null;
  }
  return minor;
}

/**
 * Formats integer minor units into a major currency input string
 * using integer division/modulo without floating-point division.
 */
export function minorToMajorString(minorUnits) {
  if (!Number.isInteger(minorUnits) || minorUnits < 0) {
    return "";
  }
  const whole = Math.floor(minorUnits / 100);
  const remainder = minorUnits % 100;
  if (remainder === 0) {
    return String(whole);
  }
  return `${whole}.${String(remainder).padStart(2, "0")}`;
}

/**
 * Builds query parameters for GET /api/v1/services/my-services.
 */
export function buildManagedServicesParams({
  search = "",
  category = "",
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };

  const trimmedSearch = String(search || "").trim();
  if (trimmedSearch) params.search = trimmedSearch;

  const trimmedCategory = String(category || "").trim();
  if (trimmedCategory) params.category = trimmedCategory;

  const trimmedStatus = String(status || "").trim().toLowerCase();
  if (trimmedStatus) params.status = trimmedStatus;

  return params;
}

/**
 * Builds a clean POST /api/v1/services payload without protected fields.
 */
export function buildCreateServicePayload({
  title,
  description,
  category,
  priceMinor,
  currency,
  duration,
  images,
  serviceAreas,
}) {
  return {
    title: String(title || "").trim(),
    description: String(description || "").trim(),
    category: String(category || "").trim(),
    price: priceMinor,
    currency: String(currency || "BDT").trim().toUpperCase(),
    duration: Number(duration),
    images: Array.isArray(images)
      ? images.map((img) => ({
          url: String(img.url || "").trim(),
          publicId: String(img.publicId || "").trim(),
        }))
      : [],
    serviceAreas: Array.isArray(serviceAreas) ? serviceAreas : [],
  };
}

/**
 * Builds a clean PATCH /api/v1/services/:id payload.
 */
export function buildUpdateServicePayload({
  title,
  description,
  category,
  priceMinor,
  currency,
  duration,
  images,
  serviceAreas,
  status,
}) {
  const payload = buildCreateServicePayload({
    title,
    description,
    category,
    priceMinor,
    currency,
    duration,
    images,
    serviceAreas,
  });

  if (status === "active" || status === "inactive") {
    payload.status = status;
  }

  return payload;
}

