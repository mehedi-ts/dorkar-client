"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/forms/Input";
import { Select } from "@/components/forms/Select";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { normalizeAreaText } from "@/utils/normalizeText";

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat,
}));

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    const normalizedArea = normalizeAreaText(area);
    if (normalizedArea) params.set("area", normalizedArea);

    const queryString = params.toString();
    router.push(queryString ? `${ROUTES.SERVICES}?${queryString}` : ROUTES.SERVICES);
  };

  return (
    <section className="bg-warm-white border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal">
              Home Services Marketplace · Bangladesh
            </p>
            <h1 className="mt-2.5 sm:mt-3 font-display text-[28px] sm:text-4xl lg:text-[44px] font-bold text-navy leading-[1.16]">
              Reliable home services, booked with clear pricing and scheduled
              precision.
            </h1>
            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-charcoal max-w-2xl leading-relaxed">
              Discover vetted professionals for cleaning, AC repair, plumbing,
              and electrical work across Dhaka. View upfront BDT pricing, pick
              an open slot, and track your booking from request to completion.
            </p>

            <form
              onSubmit={handleSearch}
              aria-label="Search home services"
              className="mt-6 sm:mt-8 bg-surface border border-mist rounded-md p-3.5 sm:p-4 shadow-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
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
                <div className="lg:col-span-2">
                  <Button type="submit" variant="primary" className="w-full h-10">
                    Search
                  </Button>
                </div>
              </div>
            </form>

            <dl className="mt-6 sm:mt-8 grid grid-cols-3 gap-3 sm:gap-4 pt-5 sm:pt-6 border-t border-mist max-w-xl">
              <div>
                <dt className="text-xs text-charcoal">Pricing</dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-navy">
                  Upfront BDT (৳)
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal">Scheduling</dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-navy">
                  Slot-Verified
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal">Payments</dt>
                <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-navy">
                  Protected Checkout
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-surface border border-mist rounded-md overflow-hidden shadow-sm">
              <div className="aspect-[4/3] bg-mist/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=80"
                  alt="Well-maintained modern home kitchen serviced by verified professionals"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="px-4 sm:px-5 py-3 border-t border-mist flex items-center justify-between text-xs text-charcoal">
                <span>Verified Home Professionals</span>
                <span className="font-medium text-teal">
                  No hidden call-out fees
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

