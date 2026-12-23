import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Skeleton } from "@/components/common/Skeleton";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";

async function ServiceDetailWrapper({ params }) {
  const { serviceId } = await params;
  return <ServiceDetailClient serviceId={serviceId} />;
}

export default function ServiceDetailPage({ params }) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <Skeleton className="lg:col-span-7 h-96" />
              <Skeleton className="lg:col-span-5 h-96" />
            </div>
          }
        >
          <ServiceDetailWrapper params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
