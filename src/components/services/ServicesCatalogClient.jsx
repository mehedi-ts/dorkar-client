"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Button,
  EmptyState,
  Input,
  Pagination,
  Select,
  ServiceCard,
} from "@/components";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { SERVICE_STATUS } from "@/constants/statuses";
import { mockServices } from "@/mocks";
import { matchesArea, normalizeAreaText } from "@/utils/normalizeText";

const PAGE_SIZE = 8;

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((c) => ({
  value: c,
  label: c,
}));

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export function ServicesCatalogClient() {
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("search") || ""
  );
  const [categoryFilter, setCategoryFilter] = useState(
    () => searchParams.get("category") || ""
  );
  const [areaFilter, setAreaFilter] = useState(
    () => searchParams.get("area") || ""
  );
  const [maxPriceBdt, setMaxPriceBdt] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const activeServices = useMemo(
    () => mockServices.filter((s) => s.status === SERVICE_STATUS.ACTIVE),
    []
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const areaQuery = normalizeAreaText(areaFilter);
    const maxMinor =
      maxPriceBdt && Number(maxPriceBdt) > 0
        ? Number(maxPriceBdt) * 100
        : null;

    const list = activeServices.filter((service) => {
      if (categoryFilter && service.category !== categoryFilter) return false;
      if (
        areaQuery &&
        !service.serviceAreas?.some((a) => matchesArea(a, areaQuery))
      ) {
        return false;
      }
      if (maxMinor !== null && service.price > maxMinor) return false;
      if (!q) return true;
      return (
        service.title.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [
    activeServices,
    searchQuery,
    categoryFilter,
    areaFilter,
    maxPriceBdt,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredServices.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedServices = filteredServices.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setAreaFilter("");
    setMaxPriceBdt("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-8">
      <section className="bg-surface border border-mist rounded-md p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Service Directory
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-navy">
              Browse home services
            </h1>
          </div>
          <p className="text-xs text-charcoal">
            Showing {filteredServices.length} active{" "}
            {filteredServices.length === 1 ? "service" : "services"}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4">
            <Input
              label="Search"
              placeholder="e.g. cleaning, AC, wiring"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-2">
            <Select
              label="Category"
              placeholder="All categories"
              options={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              label="Area"
              placeholder="e.g. Dhanmondi"
              value={areaFilter}
              onChange={(e) => {
                setAreaFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              label="Max price (BDT)"
              type="number"
              min="0"
              placeholder="e.g. 2500"
              value={maxPriceBdt}
              onChange={(e) => {
                setMaxPriceBdt(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-2">
            <Select
              label="Sort by"
              placeholder=""
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            />
          </div>
        </div>
      </section>

      {paginatedServices.length === 0 ? (
        <EmptyState
          title="No matching services found"
          description="Try broadening your search, choosing another category, or clearing the area filter."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset all filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {paginatedServices.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredServices.length}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}

