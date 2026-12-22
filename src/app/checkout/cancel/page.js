import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "Checkout Cancelled — Dorkar",
  description: "Your payment checkout was cancelled.",
};

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg w-full bg-surface border border-mist rounded-md p-6 sm:p-8 text-center space-y-4">
          <Badge variant="warning">Payment Cancelled</Badge>
          <h1 className="font-display text-2xl font-bold text-navy">
            Checkout was not completed
          </h1>
          <p className="text-sm text-charcoal leading-relaxed">
            No payment was captured. Unpaid reservations remain active for 15
            minutes before releasing the slot automatically (Proposed rule
            PD-01).
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link href={ROUTES.CUSTOMER.BOOKINGS}>
              <Button variant="primary">Go to My Bookings</Button>
            </Link>
            <Link href={ROUTES.SERVICES}>
              <Button variant="outline">Return to Services</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

