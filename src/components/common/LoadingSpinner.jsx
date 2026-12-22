const SIZE_CLASSES = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
};

export function LoadingSpinner({ size = "md", label = "Loading", className = "" }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block rounded-full border-current border-t-transparent animate-spin ${
        SIZE_CLASSES[size] || SIZE_CLASSES.md
      } ${className}`}
    />
  );
}

