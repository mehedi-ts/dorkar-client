import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Skeleton } from "@/components/common/Skeleton";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "Create Account — Dorkar",
  description: "Register as a Customer or Service Provider on Dorkar.",
};

function RegisterFormFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join Dorkar as a customer booking home services or a provider offering your expertise."
      footerPrompt="Already have an account?"
      footerLinkLabel="Log in"
      footerLinkHref={ROUTES.LOGIN}
    >
      <Suspense fallback={<RegisterFormFallback />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}

