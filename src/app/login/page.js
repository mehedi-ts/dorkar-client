import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "Log in — Dorkar",
  description: "Sign in to your Dorkar customer or provider account.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your bookings, services, and account settings."
      footerPrompt="New to Dorkar?"
      footerLinkLabel="Create an account"
      footerLinkHref={ROUTES.REGISTER}
    >
      <LoginForm />
    </AuthShell>
  );
}

