import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { formatCurrency } from "@/utils/formatCurrency";
import { Badge } from "@/components/common/Badge";

export function ServiceCard({ service, className = "" }) {
  const coverImage = service?.images?.[0]?.url;
  const primaryArea = service?.serviceAreas?.[0] || "Dhaka";

  return (
    <article
      className={`group bg-surface border border-mist rounded-md overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm hover:border-charcoal/35 flex flex-col ${className}`}
    >
      <Link
        href={ROUTES.SERVICE_DETAIL(service._id)}
        className="block aspect-[4/3] bg-mist/40 overflow-hidden"
      >
        {coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt={service.title}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-charcoal">
            No image available
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="neutral">{service.category}</Badge>
            <span className="text-xs text-charcoal">{service.duration} min</span>
          </div>

          <h3 className="mt-2.5 text-base font-semibold text-navy leading-snug line-clamp-2">
            <Link
              href={ROUTES.SERVICE_DETAIL(service._id)}
              className="hover:text-teal transition-colors"
            >
              {service.title}
            </Link>
          </h3>

          <p className="mt-1 text-xs text-charcoal">{primaryArea}</p>
        </div>

        <div className="pt-3 border-t border-mist flex items-center justify-between">
          <span className="text-base font-semibold text-navy">
            {formatCurrency(service.price, service.currency)}
          </span>
          <Link
            href={ROUTES.SERVICE_DETAIL(service._id)}
            className="text-xs font-medium text-teal hover:underline"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}

