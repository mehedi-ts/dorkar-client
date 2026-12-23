import test from "node:test";
import assert from "node:assert/strict";

function buildAdminUsersParams({
  search = "",
  role = "",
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
  const trimmedRole = String(role || "").trim().toLowerCase();
  if (trimmedRole) params.role = trimmedRole;
  const trimmedStatus = String(status || "").trim().toLowerCase();
  if (trimmedStatus) params.status = trimmedStatus;
  return params;
}

function buildAdminServicesParams({
  search = "",
  category = "",
  providerId = "",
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
  const trimmedProviderId = String(providerId || "").trim();
  if (trimmedProviderId) params.providerId = trimmedProviderId;
  const trimmedStatus = String(status || "").trim().toLowerCase();
  if (trimmedStatus) params.status = trimmedStatus;
  return params;
}

test("buildAdminUsersParams normalizes filters and clamps pagination", () => {
  assert.deepEqual(buildAdminUsersParams(), { page: 1, limit: 10 });
  assert.deepEqual(
    buildAdminUsersParams({
      search: "  nadia@example.com ",
      role: "PROVIDER",
      status: "BLOCKED",
      page: 3,
      limit: 25,
    }),
    {
      search: "nadia@example.com",
      role: "provider",
      status: "blocked",
      page: 3,
      limit: 25,
    }
  );
  assert.deepEqual(buildAdminUsersParams({ page: -1, limit: 500 }), {
    page: 1,
    limit: 100,
  });
});

test("buildAdminServicesParams normalizes category, providerId, status, and search", () => {
  assert.deepEqual(
    buildAdminServicesParams({
      search: "  cleaning ",
      category: "Cleaning",
      providerId: "507f1f77bcf86cd799439011",
      status: "INACTIVE",
      page: 2,
      limit: 15,
    }),
    {
      search: "cleaning",
      category: "Cleaning",
      providerId: "507f1f77bcf86cd799439011",
      status: "inactive",
      page: 2,
      limit: 15,
    }
  );
});

