import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Skeleton } from "@/components/common/Skeleton";
import { ProviderProfileClient } from "@/components/services/ProviderProfileClient";

async function ProviderProfileWrapper({ params }) {
  const { providerId } = await params;
  return <ProviderProfileClient providerId={providerId} />;
}

export default function PublicProviderProfilePage({ params }) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-72 w-full" />
            </div>
          }
        >
          <ProviderProfileWrapper params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
