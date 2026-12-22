import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Skeleton } from "@/components/common/Skeleton";
import { ServicesCatalogClient } from "@/components/services/ServicesCatalogClient";

export const metadata = {
  title: "Browse Services — Dorkar",
  description:
    "Discover verified home services across Dhaka with transparent BDT pricing.",
};

function CatalogFallback() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-36 w-full" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense fallback={<CatalogFallback />}>
          <ServicesCatalogClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

