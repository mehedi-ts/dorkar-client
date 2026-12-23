"use client";

import { LoadingSpinner } from "./LoadingSpinner";

const VARIANT_CLASSES = {
  primary:
    "bg-navy text-white hover:bg-navy/90 border border-navy shadow-xs",
  secondary:
    "bg-teal text-white hover:bg-teal/90 border border-teal shadow-xs",
  outline:
    "bg-surface text-navy border border-mist hover:border-charcoal/40 hover:bg-mist/30",
  ghost: "bg-transparent text-charcoal hover:bg-mist/50 border border-transparent",
  danger:
    "bg-danger text-white hover:bg-danger/90 border border-danger shadow-xs",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs font-medium rounded-sm gap-1.5",
  md: "h-10 px-4 text-sm font-medium rounded-md gap-2",
  lg: "h-11 px-5 text-base font-medium rounded-md gap-2",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  isLoading = false,
  disabled = false,
  className = "",
  ...props
}) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:active:scale-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {isLoading && <LoadingSpinner size="sm" className="text-current" />}
      {children}
    </button>
  );
}

