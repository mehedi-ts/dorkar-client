import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";

export function TestimonialsSection({ reviews = [] }) {
  return (
    <section id="testimonials" className="bg-surface border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Customer Feedback
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy">
              What households say
            </h2>
          </div>
          <Badge variant="neutral">Sample customer reviews</Badge>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No reviews yet"
              description="Customer reviews from completed bookings will appear here."
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((review) => (
              <blockquote
                key={review._id}
                className="bg-warm-white border border-mist rounded-md p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p
                    aria-label={`${review.rating} out of 5 stars`}
                    className="text-xs font-semibold text-gold tracking-wide"
                  >
                    {"★".repeat(review.rating)}
                    {"☆".repeat(Math.max(0, 5 - review.rating))}
                  </p>
                  <p className="mt-3 text-sm text-navy leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <footer className="pt-3 border-t border-mist">
                  <p className="text-sm font-semibold text-navy">
                    {review.customerName || "Verified Customer"}
                  </p>
                  <p className="text-xs text-charcoal">
                    {review.serviceTitle || "Completed Service"}
                    {review.area ? ` · ${review.area}` : ""}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

