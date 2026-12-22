import { forwardRef, useId } from "react";

export const Input = forwardRef(function Input(
  {
    label,
    helperText = "",
    error = "",
    id,
    required = false,
    className = "",
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-navy">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`h-10 w-full px-3 text-sm text-navy bg-surface border rounded-md transition-colors placeholder:text-charcoal/50 disabled:bg-mist/40 disabled:cursor-not-allowed ${
          error
            ? "border-danger focus:outline-danger"
            : "border-mist hover:border-charcoal/40"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-charcoal">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

