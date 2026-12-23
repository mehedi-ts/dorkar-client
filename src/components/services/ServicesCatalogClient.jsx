"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  ServiceCard,
  Skeleton,
} from "@/components";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { usePublicServicesQuery } from "@/features/services/useServiceQueries";

const PAGE_SIZE = 8;

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((c) => ({
  value: c,
  label: c,
}));

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "duration_asc", label: "Duration: Shortest first" },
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

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [debouncedArea, setDebouncedArea] = useState(areaFilter);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(maxPriceBdt);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setDebouncedArea(areaFilter);
      setDebouncedMaxPrice(maxPriceBdt);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, areaFilter, maxPriceBdt]);

  const queryFilters = useMemo(
    () => ({
      search: debouncedSearch,
      category: categoryFilter,
      area: debouncedArea,
      maxPriceBdt: debouncedMaxPrice,
      sortBy,
      page: currentPage,
      limit: PAGE_SIZE,
    }),
    [
      debouncedSearch,
      categoryFilter,
      debouncedArea,
      debouncedMaxPrice,
      sortBy,
      currentPage,
    ]
  );

  const { data, isLoading, isFetching, isError, error, refetch } =
    usePublicServicesQuery(queryFilters);

  const services = data?.items ?? [];
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setAreaFilter("");
    setMaxPriceBdt("");
    setDebouncedSearch("");
    setDebouncedArea("");
    setDebouncedMaxPrice("");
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
            {isLoading
              ? "Loading services..."
              : `Showing ${pagination.totalItems} active ${
                  pagination.totalItems === 1 ? "service" : "services"
                }${isFetching ? " (updating...)" : ""}`}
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
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </section>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          aria-busy="true"
          aria-label="Loading services"
        >
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full rounded-md" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load services"
          description={
            error?.message ||
            "We could not fetch the service directory right now."
          }
          onRetry={refetch}
        />
      ) : services.length === 0 ? (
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
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>

          <Pagination
            currentPage={pagination.currentPage || currentPage}
            totalPages={Math.max(1, pagination.totalPages || 1)}
            totalItems={pagination.totalItems || 0}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
