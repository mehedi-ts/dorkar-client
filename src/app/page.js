import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { FeaturedServicesSection } from "@/components/home/FeaturedServicesSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { FeaturedProvidersSection } from "@/components/home/FeaturedProvidersSection";
import { TrustSection } from "@/components/home/TrustSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { ProviderCtaSection } from "@/components/home/ProviderCtaSection";
import { ROLES } from "@/constants/roles";
import { SERVICE_STATUS, USER_STATUS } from "@/constants/statuses";
import { mockServices, mockUsers, mockReviews } from "@/mocks";

export default function HomePage() {
  const featuredServices = mockServices.filter(
    (service) => service.status === SERVICE_STATUS.ACTIVE
  );

  const featuredProviders = mockUsers.filter(
    (user) =>
      user.role === ROLES.PROVIDER && user.status === USER_STATUS.ACTIVE
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <CategoriesSection />
        <FeaturedServicesSection services={featuredServices} />
        <HowItWorksSection />
        <FeaturedProvidersSection providers={featuredProviders} />
        <TrustSection />
        <TestimonialsSection reviews={mockReviews} />
        <ProviderCtaSection />
      </main>
      <Footer />
    </div>
  );
}
