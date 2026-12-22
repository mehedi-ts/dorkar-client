const VARIANT_CLASSES = {
  neutral: "bg-mist/60 text-charcoal border-mist",
  navy: "bg-navy/10 text-navy border-navy/20",
  teal: "bg-teal/10 text-teal border-teal/25",
  gold: "bg-gold/15 text-navy border-gold/40",
  danger: "bg-danger-bg text-danger border-danger/20",
  warning: "bg-warning-bg text-warning border-warning/25",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-sm border ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

