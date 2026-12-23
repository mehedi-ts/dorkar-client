import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { Skeleton } from "@/components/common/Skeleton";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "Log in — Dorkar",
  description: "Sign in to your Dorkar customer or provider account.",
};

function LoginFormFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your bookings, services, and account settings."
      footerPrompt="New to Dorkar?"
      footerLinkLabel="Create an account"
      footerLinkHref={ROUTES.REGISTER}
    >
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

