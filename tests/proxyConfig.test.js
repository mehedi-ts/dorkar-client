import test from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.mjs";

test("next.config.mjs rewrites /api/v1/:path* to configured BACKEND_ORIGIN", async () => {
  const prevOrigin = process.env.BACKEND_ORIGIN;
  try {
    process.env.BACKEND_ORIGIN = "https://dorkar-api.onrender.com/api/v1/";
    const rules = await nextConfig.rewrites();
    assert.deepEqual(rules, [
      {
        source: "/api/v1/:path*",
        destination: "https://dorkar-api.onrender.com/api/v1/:path*",
      },
    ]);
  } finally {
    if (prevOrigin === undefined) {
      delete process.env.BACKEND_ORIGIN;
    } else {
      process.env.BACKEND_ORIGIN = prevOrigin;
    }
  }
});

