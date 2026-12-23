import Link from "next/link";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";

const CATEGORY_DESCRIPTIONS = {
  Cleaning: "Deep apartment, kitchen, and post-move cleaning.",
  Plumbing: "Leak repair, pipe fitting, and drainage maintenance.",
  Electrical: "Wiring checks, circuit breakers, and fixture setup.",
  "AC Repair": "Split & window AC servicing, jet wash, and gas checks.",
  Painting: "Interior room painting and damp-wall surface prep.",
  "Appliance Repair": "Washing machine, refrigerator, and oven care.",
  "Pest Control": "Safe residential cockroach, termite, and rodent treatment.",
  "Home Maintenance": "Carpentry, locks, shelving, and general repairs.",
};

export function CategoriesSection() {
  return (
    <section id="categories" className="bg-surface border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Service Categories
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy">
              Popular home services
            </h2>
          </div>
          <Link
            href={ROUTES.SERVICES}
            className="text-sm font-medium text-teal hover:underline"
          >
            View all services →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICE_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`${ROUTES.SERVICES}?category=${encodeURIComponent(category)}`}
              className="group bg-warm-white border border-mist rounded-md p-5 hover:border-navy/40 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
            >
              <h3 className="text-base font-semibold text-navy group-hover:text-teal transition-colors">
                {category}
              </h3>
              <p className="mt-1.5 text-sm text-charcoal leading-relaxed">
                {CATEGORY_DESCRIPTIONS[category] ||
                  "Scheduled professional service at transparent pricing."}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

