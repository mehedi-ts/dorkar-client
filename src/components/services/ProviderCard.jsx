import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/common/Badge";

export function ProviderCard({ provider, className = "" }) {
  const profile = provider?.providerProfile || {};
  const initials = (provider?.name || "P")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`bg-surface border border-mist rounded-md p-5 flex flex-col gap-4 ${className}`}
    >
      <div className="flex items-center gap-3.5">
        {provider?.image?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={provider.image.url}
            alt={provider.name}
            className="h-12 w-12 rounded-full object-cover border border-mist"
          />
        ) : (
          <div className="h-12 w-12 rounded-full bg-navy text-warm-white flex items-center justify-center text-sm font-semibold">
            {initials}
          </div>
        )}

        <div className="min-w-0">
          <h3 className="text-base font-semibold text-navy truncate">
            {profile.businessName || provider?.name}
          </h3>
          <p className="text-xs text-charcoal truncate">
            {provider?.name}
            {profile.experienceYears
              ? ` · ${profile.experienceYears} yrs experience`
              : ""}
          </p>
        </div>
      </div>

      {profile.bio && (
        <p className="text-sm text-charcoal line-clamp-2">{profile.bio}</p>
      )}

      {Array.isArray(profile.serviceAreas) && profile.serviceAreas.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {profile.serviceAreas.slice(0, 4).map((area) => (
            <Badge key={area} variant="neutral">
              {area}
            </Badge>
          ))}
        </div>
      )}

      {provider?._id && (
        <div className="pt-3 border-t border-mist">
          <Link
            href={ROUTES.PROVIDER_PROFILE(provider._id)}
            className="text-xs font-medium text-teal hover:underline"
          >
            View provider profile
          </Link>
        </div>
      )}
    </div>
  );
}

