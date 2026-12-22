"use client";

import { Button } from "./Button";

export function ErrorState({
  title = "Unable to load data",
  message = "Something went wrong while loading this section.",
  onRetry = null,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`bg-danger-bg border border-danger/20 rounded-md px-6 py-8 text-center ${className}`}
    >
      <h3 className="text-base font-semibold text-danger">{title}</h3>
      <p className="mt-1.5 text-sm text-charcoal max-w-md mx-auto">{message}</p>
      {onRetry && (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

