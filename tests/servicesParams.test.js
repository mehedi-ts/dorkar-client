import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCreateServicePayload,
  buildManagedServicesParams,
  buildPublicServicesParams,
  buildUpdateServicePayload,
  majorToMinorUnits,
  minorToMajorString,
} from "../src/features/services/servicesParams.js";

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

test("majorToMinorUnits and minorToMajorString convert amounts without floating-point drift", () => {
  assert.equal(majorToMinorUnits("2500"), 250000);
  assert.equal(majorToMinorUnits("2500.5"), 250050);
  assert.equal(majorToMinorUnits("19.99"), 1999);
  assert.equal(majorToMinorUnits("-5"), null);
  assert.equal(majorToMinorUnits("12.345"), null);

  assert.equal(minorToMajorString(250000), "2500");
  assert.equal(minorToMajorString(250050), "2500.50");
  assert.equal(minorToMajorString(1999), "19.99");
});

test("buildManagedServicesParams and service payload builders omit protected fields", () => {
  assert.deepEqual(
    buildManagedServicesParams({
      search: "  clean ",
      category: "Cleaning",
      status: "ACTIVE",
      page: 2,
      limit: 20,
    }),
    {
      search: "clean",
      category: "Cleaning",
      status: "active",
      page: 2,
      limit: 20,
    }
  );

  const createPayload = buildCreateServicePayload({
    title: " Deep Clean ",
    description: "Full apartment deep clean service",
    category: "Cleaning",
    priceMinor: 250000,
    currency: "bdt",
    duration: "120",
    images: [{ url: "https://cdn.example.com/a.jpg", publicId: "dorkar/a" }],
    serviceAreas: ["dhanmondi"],
  });
  assert.equal("status" in createPayload, false);
  assert.equal(createPayload.price, 250000);
  assert.equal(createPayload.currency, "BDT");

  const updatePayload = buildUpdateServicePayload({
    title: "Deep Clean",
    description: "Full apartment deep clean service",
    category: "Cleaning",
    priceMinor: 260000,
    currency: "BDT",
    duration: 120,
    images: [{ url: "https://cdn.example.com/a.jpg", publicId: "dorkar/a" }],
    serviceAreas: ["dhanmondi"],
    status: "inactive",
  });
  assert.equal(updatePayload.status, "inactive");
});

