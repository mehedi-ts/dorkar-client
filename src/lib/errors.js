/**
 * Standardizes Axios / API errors into a predictable shape
 * matching API-SD.md Section 1.4.
 */
export function normalizeApiError(error) {
  if (error?.response) {
    const { status, data } = error.response;
    return {
      success: false,
      status,
      message: data?.message || "Request failed. Please try again.",
      errors: Array.isArray(data?.errors) ? data.errors : [],
    };
  }

  if (error?.request) {
    return {
      success: false,
      status: 0,
      message: "Network error. Please check your internet connection.",
      errors: [],
    };
  }

  return {
    success: false,
    status: 0,
    message: error?.message || "An unexpected error occurred.",
    errors: [],
  };
}

/**
 * Extracts a field-to-message map from API validation errors.
 */
export function getFieldErrors(normalizedError) {
  const fieldMap = {};
  if (!Array.isArray(normalizedError?.errors)) {
    return fieldMap;
  }

  for (const item of normalizedError.errors) {
    if (item?.field && item?.message) {
      fieldMap[item.field] = item.message;
    }
  }

  return fieldMap;
}

