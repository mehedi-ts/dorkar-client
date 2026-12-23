"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/forms/Input";
import { Select } from "@/components/forms/Select";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { usePublicServicesQuery } from "@/features/services/useServiceQueries";
import { formatCurrency } from "@/utils/formatCurrency";
import { normalizeAreaText } from "@/utils/normalizeText";

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat,
}));

const QUICK_CHIPS = [
  { label: "AC servicing", search: "AC servicing", category: "AC Repair" },
  { label: "Deep cleaning", search: "Deep cleaning", category: "Cleaning" },
  { label: "Leak repair", search: "Leak repair", category: "Plumbing" },
  { label: "Fan installation", search: "Fan installation", category: "Electrical" },
];

const TRUST_ITEMS = [
  {
    label: "See the price before booking",
    icon: (
      <svg
        className="w-4 h-4 text-teal shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="m6.75 10.25 2.25 2.25 4.5-4.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Choose your time slot",
    icon: (
      <svg
        className="w-4 h-4 text-teal shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="10"
          cy="10"
          r="7.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M10 6v4l2.5 1.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Pay securely",
    icon: (
      <svg
        className="w-4 h-4 text-teal shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 2.5 4 5v4.5c0 4 2.55 7.4 6 8.5 3.45-1.1 6-4.5 6-8.5V5l-6-2.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="m7.5 10.25 1.75 1.75 3.25-3.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");

  const { data: acServicesData } = usePublicServicesQuery({
    category: "AC Repair",
    sortBy: "price_asc",
    page: 1,
    limit: 1,
  });

  const startingAcPrice = acServicesData?.items?.[0]?.price;
  const acCaption = Number.isFinite(startingAcPrice)
    ? `AC servicing, from ${formatCurrency(startingAcPrice)}`
    : "AC servicing";

  const navigateToServices = (nextSearch, nextCategory, nextArea) => {
    const params = new URLSearchParams();
    if (nextSearch?.trim()) params.set("search", nextSearch.trim());
    if (nextCategory) params.set("category", nextCategory);
    const normalizedArea = normalizeAreaText(nextArea || "");
    if (normalizedArea) params.set("area", normalizedArea);

    const queryString = params.toString();
    router.push(
      queryString ? `${ROUTES.SERVICES}?${queryString}` : ROUTES.SERVICES
    );
  };

  const handleSearch = (event) => {
    event.preventDefault();
    navigateToServices(search, category, area);
  };

  return (
    <section className="bg-warm-white border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-7 lg:gap-10 items-stretch">
          <div className="flex flex-col justify-between min-w-0 animate-fade-up">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-teal">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-teal"
                  aria-hidden="true"
                />
                <span>Home Services Marketplace · Dhaka</span>
              </div>

              <h1 className="mt-3 font-display text-[28px] sm:text-[36px] lg:text-[42px] font-bold text-navy leading-[1.13] tracking-[-0.025em] max-w-xl">
                Home repairs and cleaning, at a price you see first.
              </h1>

              <p className="mt-3 text-sm sm:text-base text-charcoal max-w-xl leading-relaxed">
                Book AC, plumbing, electrical and cleaning services across Dhaka.
                Pick a time and track your booking.
              </p>

              <form
                onSubmit={handleSearch}
                aria-label="Search home services"
                className="mt-5 sm:mt-6 bg-surface border border-mist rounded-lg p-3 sm:p-4 shadow-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3 items-end">
                  <div className="lg:col-span-4">
                    <Input
                      label="What do you need?"
                      placeholder="e.g. AC servicing, cleaning"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <div className="lg:col-span-3">
                    <Select
                      label="Category"
                      placeholder="All categories"
                      options={CATEGORY_OPTIONS}
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    />
                  </div>
                  <div className="lg:col-span-3">
                    <Input
                      label="Area"
                      placeholder="e.g. Dhanmondi"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-2">
                    <Button
                      type="submit"
                      variant="primary"
                      className="w-full h-10"
                    >
                      Search
                    </Button>
                  </div>
                </div>
              </form>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-charcoal/80 mr-0.5">
                  Popular:
                </span>
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() =>
                      navigateToServices(chip.search, chip.category, area)
                    }
                    className="inline-flex items-center min-h-[30px] px-3 py-1 rounded-full text-xs font-medium bg-surface text-charcoal border border-mist hover:border-teal/50 hover:text-navy hover:bg-teal/[0.04] transition-all duration-150 active:scale-[0.98] cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <ul className="mt-6 pt-4 border-t border-mist flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-start sm:items-center gap-3 sm:gap-5 lg:gap-6">
              {TRUST_ITEMS.map((item) => (
                <li
                  key={item.label}
                  className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-navy"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col min-w-0 animate-fade-in">
            <figure className="flex-1 flex flex-col bg-surface border border-mist rounded-lg overflow-hidden shadow-sm">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[300px] lg:min-h-[360px] bg-mist/40 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80"
                  alt="Technician servicing an indoor air conditioning unit"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="px-4 sm:px-5 py-3 border-t border-mist bg-surface flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-navy truncate">
                    {acCaption}
                  </p>
                  <p className="text-xs text-charcoal/80">
                    Dhaka · Verified technicians
                  </p>
                </div>
                <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-sm text-[11px] font-semibold bg-warm-white text-teal border border-mist">
                  Upfront BDT
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
