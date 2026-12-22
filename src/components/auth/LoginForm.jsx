"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/forms/Input";
import { Badge } from "@/components/common/Badge";
import { useToast } from "@/components/common/Toast";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { ROLES } from "@/constants/roles";
import { ROLE_HOME_ROUTES, ROUTES } from "@/constants/routes";
import { isValidEmail, isValidPassword } from "@/utils/validators";

export function LoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { isMockEnabled, switchRole } = useMockAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmittingMock, setIsSubmittingMock] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values) => {
    setFormError("");
    setIsSubmittingMock(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 400));

      if (!isMockEnabled) {
        setFormError(
          "Backend authentication is not connected yet. Mock login is available in development mode only."
        );
        return;
      }

      const normalizedEmail = values.email.trim().toLowerCase();
      const targetRole = normalizedEmail.includes("admin")
        ? ROLES.ADMIN
        : normalizedEmail.includes("provider") ||
            normalizedEmail.includes("karim")
          ? ROLES.PROVIDER
          : ROLES.CUSTOMER;

      switchRole(targetRole);
      showToast({
        title: "Signed in (Mock Preview)",
        message: `Previewing as ${targetRole}.`,
        tone: "success",
      });
      router.push(ROLE_HOME_ROUTES[targetRole] || ROUTES.HOME);
    } catch {
      setFormError("Unable to complete sign-in. Please try again.");
    } finally {
      setIsSubmittingMock(false);
    }
  };

  const handleMockGoogleSignIn = async () => {
    setFormError("");
    setIsSubmittingMock(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      if (!isMockEnabled) {
        setFormError(
          "Google OAuth requires backend verification (Phase 6) and is disabled in production builds."
        );
        return;
      }
      switchRole(ROLES.CUSTOMER);
      showToast({
        title: "Google Sign-In (Frontend Mock)",
        message: "Simulated Google login as Customer.",
        tone: "info",
      });
      router.push(ROLE_HOME_ROUTES[ROLES.CUSTOMER]);
    } finally {
      setIsSubmittingMock(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="bg-danger-bg border border-danger/25 text-danger text-sm rounded-md px-4 py-3"
        >
          {formError}
        </div>
      )}

      <Input
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        error={errors.email?.message}
        {...register("email", {
          required: "Email address is required.",
          validate: (val) =>
            isValidEmail(val) || "Please enter a valid email address.",
        })}
      />

      <div className="space-y-1.5">
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            className="pr-16"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required.",
              validate: (val) =>
                isValidPassword(val) ||
                "Password must be at least 8 characters.",
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 top-[34px] text-xs font-medium text-teal hover:text-navy px-1.5 py-1 rounded-sm cursor-pointer"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isSubmittingMock}
        className="w-full"
      >
        Log in
      </Button>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-mist" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface px-3 text-xs text-charcoal">or</span>
        </div>
      </div>

      <div className="space-y-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isSubmittingMock}
          onClick={handleMockGoogleSignIn}
          className="w-full"
        >
          <span>Continue with Google</span>
          <Badge variant="neutral" className="ml-1">
            Frontend Mock
          </Badge>
        </Button>
        <p className="text-xs text-charcoal/80 text-center">
          Google OAuth credential verification will be connected in Phase 6.
        </p>
      </div>
    </form>
  );
}

