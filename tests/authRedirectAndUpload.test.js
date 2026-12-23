import test from "node:test";
import assert from "node:assert/strict";

const ROLE_HOME_ROUTES = {
  customer: "/customer/dashboard",
  provider: "/provider/dashboard",
  admin: "/admin/dashboard",
};

const ROLE_ROUTE_PREFIXES = {
  customer: "/customer",
  provider: "/provider",
  admin: "/admin",
};

function getSafeRedirectTarget(redirectParam, userRole) {
  const defaultRoute = ROLE_HOME_ROUTES[userRole] || "/";
  if (!redirectParam || typeof redirectParam !== "string") {
    return defaultRoute;
  }
  if (!redirectParam.startsWith("/") || redirectParam.startsWith("//")) {
    return defaultRoute;
  }
  if (redirectParam === "/login" || redirectParam === "/register") {
    return defaultRoute;
  }
  const matchedRoleEntry = Object.entries(ROLE_ROUTE_PREFIXES).find(
    ([, prefix]) =>
      redirectParam === prefix || redirectParam.startsWith(`${prefix}/`)
  );
  if (matchedRoleEntry && matchedRoleEntry[0] !== userRole) {
    return defaultRoute;
  }
  return redirectParam;
}

function sanitizeMultipartHeaders(config) {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    if (typeof config.headers?.delete === "function") {
      config.headers.delete("Content-Type");
    } else if (config.headers) {
      delete config.headers["Content-Type"];
    }
  }
  return config;
}

test("getSafeRedirectTarget routes roles to their dashboards and enforces role-compatible redirects", () => {
  assert.equal(getSafeRedirectTarget(null, "customer"), "/customer/dashboard");
  assert.equal(getSafeRedirectTarget(null, "provider"), "/provider/dashboard");
  assert.equal(getSafeRedirectTarget(null, "admin"), "/admin/dashboard");

  assert.equal(
    getSafeRedirectTarget("/customer/bookings", "customer"),
    "/customer/bookings"
  );
  assert.equal(
    getSafeRedirectTarget("/admin/users", "customer"),
    "/customer/dashboard"
  );
  assert.equal(
    getSafeRedirectTarget("//evil.example.com", "provider"),
    "/provider/dashboard"
  );
  assert.equal(
    getSafeRedirectTarget("/login", "admin"),
    "/admin/dashboard"
  );
});

test("sanitizeMultipartHeaders removes Content-Type for FormData and preserves JSON Content-Type", () => {
  const formData = new FormData();
  formData.append("image", new Blob(["abc"], { type: "image/png" }), "test.png");

  const multipartConfig = sanitizeMultipartHeaders({
    data: formData,
    headers: { "Content-Type": "application/json" },
  });
  assert.equal("Content-Type" in multipartConfig.headers, false);

  const jsonConfig = sanitizeMultipartHeaders({
    data: { name: "Dorkar" },
    headers: { "Content-Type": "application/json" },
  });
  assert.equal(jsonConfig.headers["Content-Type"], "application/json");
});

