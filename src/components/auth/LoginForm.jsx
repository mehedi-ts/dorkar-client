"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/forms/Input";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/providers/AuthProvider";
import {
  ROLE_HOME_ROUTES,
  ROLE_ROUTE_PREFIXES,
  ROUTES,
} from "@/constants/routes";
import { getFieldErrors } from "@/lib/errors";
import { isValidEmail, isValidPassword } from "@/utils/validators";

function getSafeRedirectTarget(redirectParam, userRole) {
  const defaultRoute = ROLE_HOME_ROUTES[userRole] || ROUTES.HOME;
  if (!redirectParam || typeof redirectParam !== "string") {
    return defaultRoute;
  }

  if (!redirectParam.startsWith("/") || redirectParam.startsWith("//")) {
    return defaultRoute;
  }

  if (redirectParam === ROUTES.LOGIN || redirectParam === ROUTES.REGISTER) {
    return defaultRoute;
  }

  const matchedRoleEntry = Object.entries(ROLE_ROUTE_PREFIXES).find(
    ([, prefix]) =>
      redirectParam === prefix || redirectParam.startsWith(`${prefix}/`)
  );

  if (matchedRoleEntry && matchedRoleEntry[0] !== userRole) {
    return defaultRoute;
  }

  return redirectParam;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { login, isAuthenticated, isLoading, role } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);

  const redirectParam = searchParams.get("redirect");

  useEffect(() => {
    if (
      !isLoading &&
      isAuthenticated &&
      role &&
      !isSubmitting &&
      !hasNavigated
    ) {
      router.replace(getSafeRedirectTarget(redirectParam, role));
    }
  }, [
    isLoading,
    isAuthenticated,
    role,
    redirectParam,
    isSubmitting,
    hasNavigated,
    router,
  ]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values) => {
    setFormError("");
    setIsSubmitting(true);

    try {
      const authenticatedUser = await login({
        email: values.email.trim(),
        password: values.password,
      });

      const targetRoute = getSafeRedirectTarget(
        redirectParam,
        authenticatedUser?.role
      );

      showToast({
        title: "Welcome back",
        message: `Signed in as ${authenticatedUser?.name || "user"}.`,
        tone: "success",
      });

      setHasNavigated(true);
      router.replace(targetRoute);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        setError(field, { message });
      });

      setFormError(
        err?.message || "Unable to complete sign-in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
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
        isLoading={isSubmitting}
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
          disabled
          className="w-full"
        >
          <span>Continue with Google (Coming Soon)</span>
        </Button>
        <p className="text-xs text-charcoal/80 text-center">
          Google Sign-In will be enabled after OAuth integration.
        </p>
      </div>
    </form>
  );
}

