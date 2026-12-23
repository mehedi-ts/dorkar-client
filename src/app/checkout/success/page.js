import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Skeleton } from "@/components/common/Skeleton";
import { CheckoutSuccessClient } from "@/components/booking/CheckoutSuccessClient";

export const metadata = {
  title: "Payment Verification — Dorkar",
  description: "Verifying your Stripe Checkout payment status.",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <Suspense fallback={<Skeleton className="max-w-lg w-full h-64 rounded-md" />}>
          <CheckoutSuccessClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
