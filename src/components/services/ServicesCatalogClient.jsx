"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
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

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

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

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState(categoryFilter);
  const [draftArea, setDraftArea] = useState(areaFilter);
  const [draftMaxPrice, setDraftMaxPrice] = useState(maxPriceBdt);
  const [draftSortBy, setDraftSortBy] = useState(sortBy);

  const sheetTitleId = useId();
  const sheetRef = useRef(null);
  const filterButtonRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setDebouncedArea(areaFilter);
      setDebouncedMaxPrice(maxPriceBdt);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, areaFilter, maxPriceBdt]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const returnFocusEl = filterButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      const sheetEl = sheetRef.current;
      if (!sheetEl) return;
      const focusables = sheetEl.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        sheetEl.focus();
      }
    });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileFiltersOpen(false);
        return;
      }

      if (event.key === "Tab" && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) {
          event.preventDefault();
          sheetRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      returnFocusEl?.focus();
    };
  }, [mobileFiltersOpen]);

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
    setDraftCategory("");
    setDraftArea("");
    setDraftMaxPrice("");
    setDraftSortBy("newest");
    setCurrentPage(1);
  };

  const openMobileFilters = () => {
    setDraftCategory(categoryFilter);
    setDraftArea(areaFilter);
    setDraftMaxPrice(maxPriceBdt);
    setDraftSortBy(sortBy);
    setMobileFiltersOpen(true);
  };

  const applyMobileFilters = (event) => {
    event?.preventDefault();
    setCategoryFilter(draftCategory);
    setAreaFilter(draftArea);
    setDebouncedArea(draftArea);
    setMaxPriceBdt(draftMaxPrice);
    setDebouncedMaxPrice(draftMaxPrice);
    setSortBy(draftSortBy);
    setCurrentPage(1);
    setMobileFiltersOpen(false);
  };

  const clearDraftAndFilters = () => {
    resetFilters();
    setMobileFiltersOpen(false);
  };

  const activeSheetCount =
    (categoryFilter ? 1 : 0) +
    (areaFilter.trim() ? 1 : 0) +
    (maxPriceBdt !== "" ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);

  const activeChips = [];
  if (searchQuery.trim()) {
    activeChips.push({
      key: "search",
      label: `Search: ${searchQuery.trim()}`,
      onRemove: () => {
        setSearchQuery("");
        setDebouncedSearch("");
        setCurrentPage(1);
      },
    });
  }
  if (categoryFilter) {
    activeChips.push({
      key: "category",
      label: categoryFilter,
      onRemove: () => {
        setCategoryFilter("");
        setCurrentPage(1);
      },
    });
  }
  if (areaFilter.trim()) {
    activeChips.push({
      key: "area",
      label: `Area: ${areaFilter.trim()}`,
      onRemove: () => {
        setAreaFilter("");
        setDebouncedArea("");
        setCurrentPage(1);
      },
    });
  }
  if (maxPriceBdt !== "") {
    activeChips.push({
      key: "maxPrice",
      label: `Max ৳${maxPriceBdt}`,
      onRemove: () => {
        setMaxPriceBdt("");
        setDebouncedMaxPrice("");
        setCurrentPage(1);
      },
    });
  }
  if (sortBy !== "newest") {
    const sortLabel =
      SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || sortBy;
    activeChips.push({
      key: "sort",
      label: sortLabel,
      onRemove: () => {
        setSortBy("newest");
        setCurrentPage(1);
      },
    });
  }

  return (
    <div className="space-y-5 sm:space-y-8">
      <section className="bg-surface border border-mist rounded-md p-4 sm:p-5 lg:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3">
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

        {/* Compact Mobile Filter Toolbar */}
        <div className="mt-4 md:hidden space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <Input
                aria-label="Search services"
                placeholder="Search services (e.g. AC, cleaning)"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <button
              ref={filterButtonRef}
              type="button"
              onClick={openMobileFilters}
              aria-haspopup="dialog"
              aria-expanded={mobileFiltersOpen}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-md border border-mist bg-warm-white text-sm font-medium text-navy hover:border-charcoal/40 transition-all duration-150 active:scale-[0.98] cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-teal shrink-0"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 5h14M6 10h8M8.5 15h3"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
              <span>Filters</span>
              {activeSheetCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-semibold bg-navy text-white">
                  {activeSheetCount}
                </span>
              )}
            </button>
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove ${chip.label} filter`}
                  className="inline-flex items-center gap-1.5 min-h-[28px] px-2.5 py-0.5 rounded-full text-xs font-medium bg-warm-white text-navy border border-mist hover:border-charcoal/40 transition-all duration-150 active:scale-[0.97] cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <span className="text-charcoal/70" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}
              {activeChips.length > 1 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-teal hover:underline px-1.5 py-1 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop & Tablet Filter Bar */}
        <div className="hidden md:grid md:grid-cols-6 lg:grid-cols-12 gap-3 mt-5">
          <div className="md:col-span-2 lg:col-span-4">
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
          <div className="md:col-span-1 lg:col-span-2">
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
          <div className="md:col-span-1 lg:col-span-2">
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
          <div className="md:col-span-1 lg:col-span-2">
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
          <div className="md:col-span-1 lg:col-span-2">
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

      {/* Mobile Bottom Sheet for Advanced Filters */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end bg-navy/45 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={sheetTitleId}
            tabIndex={-1}
            className="w-full max-h-[88vh] bg-surface border-t border-mist rounded-t-xl shadow-md flex flex-col overflow-hidden outline-none animate-sheet-up"
          >
            <div className="px-4 py-3.5 border-b border-mist flex items-center justify-between shrink-0">
              <h2
                id={sheetTitleId}
                className="font-display text-base font-semibold text-navy"
              >
                Filter &amp; Sort
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="inline-flex items-center justify-center w-10 h-10 text-charcoal hover:text-navy rounded-md cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 5l10 10M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <form
              onSubmit={applyMobileFilters}
              className="flex-1 flex flex-col min-h-0"
            >
              <div className="px-4 py-4 space-y-4 overflow-y-auto">
                <Select
                  label="Category"
                  placeholder="All categories"
                  options={CATEGORY_OPTIONS}
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                />
                <Input
                  label="Area / Location"
                  placeholder="e.g. Dhanmondi, Banani"
                  value={draftArea}
                  onChange={(e) => setDraftArea(e.target.value)}
                />
                <Input
                  label="Max price (BDT)"
                  type="number"
                  min="0"
                  placeholder="e.g. 2500"
                  value={draftMaxPrice}
                  onChange={(e) => setDraftMaxPrice(e.target.value)}
                />
                <Select
                  label="Sort by"
                  placeholder=""
                  options={SORT_OPTIONS}
                  value={draftSortBy}
                  onChange={(e) => setDraftSortBy(e.target.value)}
                />
              </div>

              <div className="px-4 py-3.5 bg-warm-white border-t border-mist flex items-center gap-3 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearDraftAndFilters}
                  className="flex-1 min-h-[44px]"
                >
                  Clear All
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1 min-h-[44px]"
                >
                  Apply Filters
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
          message={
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
