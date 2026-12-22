"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/forms/Input";
import { Checkbox } from "@/components/forms/Checkbox";
import { Badge } from "@/components/common/Badge";
import { useToast } from "@/components/common/Toast";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { ROLES } from "@/constants/roles";
import { ROLE_HOME_ROUTES, ROUTES } from "@/constants/routes";
import { isValidEmail, isValidPassword } from "@/utils/validators";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { isMockEnabled, switchRole } = useMockAuth();

  const initialRole =
    searchParams.get("role") === ROLES.PROVIDER
      ? ROLES.PROVIDER
      : ROLES.CUSTOMER;

  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmittingMock, setIsSubmittingMock] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: initialRole,
      acceptTerms: false,
    },
  });

  const onSubmit = async (values) => {
    setFormError("");
    setIsSubmittingMock(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 450));

      if (!isMockEnabled) {
        setFormError(
          "Backend registration is not connected yet. Mock registration is available in development mode only."
        );
        return;
      }

      switchRole(values.role);
      showToast({
        title: "Account created (Mock Preview)",
        message: `Registered as ${values.role === ROLES.PROVIDER ? "Service Provider" : "Customer"}.`,
        tone: "success",
      });
      router.push(ROLE_HOME_ROUTES[values.role] || ROUTES.HOME);
    } catch {
      setFormError("Unable to complete registration. Please try again.");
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
      // Per Architecture Decision AD-06: New Google users default to customer.
      switchRole(ROLES.CUSTOMER);
      showToast({
        title: "Google Sign-In (Frontend Mock)",
        message: "New Google accounts default to Customer.",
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

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-navy">
          Account type <span className="text-danger">*</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setSelectedRole(ROLES.CUSTOMER);
              setValue("role", ROLES.CUSTOMER);
            }}
            aria-pressed={selectedRole === ROLES.CUSTOMER}
            className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
              selectedRole === ROLES.CUSTOMER
                ? "border-navy bg-navy/5"
                : "border-mist bg-surface hover:border-charcoal/40"
            }`}
          >
            <p className="text-sm font-semibold text-navy">Customer</p>
            <p className="mt-0.5 text-xs text-charcoal">
              Book trusted home services
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedRole(ROLES.PROVIDER);
              setValue("role", ROLES.PROVIDER);
            }}
            aria-pressed={selectedRole === ROLES.PROVIDER}
            className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
              selectedRole === ROLES.PROVIDER
                ? "border-teal bg-teal/5"
                : "border-mist bg-surface hover:border-charcoal/40"
            }`}
          >
            <p className="text-sm font-semibold text-navy">Service Provider</p>
            <p className="mt-0.5 text-xs text-charcoal">
              List services and manage jobs
            </p>
          </button>
        </div>
        <input type="hidden" {...register("role")} />
      </fieldset>

      <Input
        label="Full name"
        type="text"
        autoComplete="name"
        placeholder="e.g. Nadia Rahman"
        required
        error={errors.name?.message}
        {...register("name", {
          required: "Full name is required.",
          validate: (val) =>
            val.trim().length >= 2 || "Name must be at least 2 characters.",
        })}
      />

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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            required
            className="pr-14"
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

        <div className="relative">
          <Input
            label="Confirm password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter password"
            required
            className="pr-14"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Please confirm your password.",
              validate: (val) =>
                val === getValues("password") || "Passwords do not match.",
            })}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            className="absolute right-2.5 top-[34px] text-xs font-medium text-teal hover:text-navy px-1.5 py-1 rounded-sm cursor-pointer"
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <Checkbox
        label="I accept the Terms and Conditions"
        description="Your account is subject to Dorkar marketplace safety and booking guidelines."
        error={errors.acceptTerms?.message}
        {...register("acceptTerms", {
          required: "You must accept the Terms and Conditions to continue.",
          validate: (val) =>
            val === true ||
            "You must accept the Terms and Conditions to continue.",
        })}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isSubmittingMock}
        className="w-full"
      >
        Create account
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
          New Google accounts default to Customer. Provider onboarding is
          separate.
        </p>
      </div>
    </form>
  );
}
