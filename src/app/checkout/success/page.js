import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "Checkout Submitted — Dorkar",
  description: "Your booking checkout has been submitted.",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg w-full bg-surface border border-mist rounded-md p-6 sm:p-8 text-center space-y-4">
          <Badge variant="teal">Checkout Return (Frontend Mock)</Badge>
          <h1 className="font-display text-2xl font-bold text-navy">
            Payment session submitted
          </h1>
          <p className="text-sm text-charcoal leading-relaxed">
            In production, your booking moves to{" "}
            <span className="font-mono text-navy">pending_approval</span> only
            after Stripe webhook verification confirms the payment. You can
            track live status in your bookings dashboard.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link href={ROUTES.CUSTOMER.BOOKINGS}>
              <Button variant="primary">View My Bookings</Button>
            </Link>
            <Link href={ROUTES.SERVICES}>
              <Button variant="outline">Browse More Services</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

