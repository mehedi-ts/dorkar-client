import test from "node:test";
import assert from "node:assert/strict";
import { buildPublicServicesParams } from "../src/features/services/servicesParams.js";

test("buildPublicServicesParams maps default filters and pagination", () => {
  const params = buildPublicServicesParams();
  assert.deepEqual(params, {
    sort: "createdAt",
    order: "desc",
    page: 1,
    limit: 8,
  });
});

test("buildPublicServicesParams converts BDT max/min prices to integer minor units and trims text", () => {
  const params = buildPublicServicesParams({
    search: "  AC repair  ",
    category: "AC Repair",
    area: "  Dhanmondi ",
    minPriceBdt: "500",
    maxPriceBdt: "2500.5",
    sortBy: "price_asc",
    page: 2,
    limit: 12,
  });

  assert.deepEqual(params, {
    search: "AC repair",
    category: "AC Repair",
    area: "Dhanmondi",
    minPrice: 50000,
    maxPrice: 250050,
    sort: "price",
    order: "asc",
    page: 2,
    limit: 12,
  });
});

test("buildPublicServicesParams supports duration_asc and price_desc sort presets", () => {
  assert.equal(buildPublicServicesParams({ sortBy: "price_desc" }).sort, "price");
  assert.equal(buildPublicServicesParams({ sortBy: "price_desc" }).order, "desc");
  assert.equal(buildPublicServicesParams({ sortBy: "duration_asc" }).sort, "duration");
  assert.equal(buildPublicServicesParams({ sortBy: "duration_asc" }).order, "asc");
});

test("buildPublicServicesParams ignores invalid or zero maxPriceBdt and clamps page/limit", () => {
  const params = buildPublicServicesParams({
    maxPriceBdt: "0",
    minPriceBdt: "-10",
    page: -3,
    limit: 500,
  });

  assert.equal(params.maxPrice, undefined);
  assert.equal(params.minPrice, undefined);
  assert.equal(params.page, 1);
  assert.equal(params.limit, 100);
});

