import { forwardRef, useId } from "react";

export const Select = forwardRef(function Select(
  {
    label,
    options = [],
    placeholder = "Select an option",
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
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-navy">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`h-10 w-full px-3 text-sm text-navy bg-surface border rounded-md transition-colors disabled:bg-mist/40 disabled:cursor-not-allowed ${
          error
            ? "border-danger focus:outline-danger"
            : "border-mist hover:border-charcoal/40"
        } ${className}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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

