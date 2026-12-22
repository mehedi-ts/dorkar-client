import { forwardRef, useId } from "react";

export const Checkbox = forwardRef(function Checkbox(
  { label, description = "", error = "", id, className = "", ...props },
  ref
) {
  const generatedId = useId();
  const checkboxId = id || generatedId;
  const errorId = `${checkboxId}-error`;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-2.5">
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={`mt-0.5 h-4 w-4 rounded-sm border-mist text-teal accent-teal cursor-pointer ${className}`}
          {...props}
        />
        {(label || description) && (
          <label htmlFor={checkboxId} className="text-sm cursor-pointer">
            {label && <span className="font-medium text-navy">{label}</span>}
            {description && (
              <p className="text-xs text-charcoal mt-0.5">{description}</p>
            )}
          </label>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
});

