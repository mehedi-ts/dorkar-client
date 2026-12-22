export function StatCard({
  label,
  value,
  subtitle = "",
  accent = "navy",
  className = "",
}) {
  const accentBorder =
    accent === "teal"
      ? "border-l-teal"
      : accent === "gold"
      ? "border-l-gold"
      : "border-l-navy";

  return (
    <div
      className={`bg-surface border border-mist border-l-[3px] ${accentBorder} rounded-md p-5 ${className}`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-charcoal">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-bold text-navy">{value}</p>
      {subtitle && (
        <p className="mt-1 text-xs text-charcoal">{subtitle}</p>
      )}
    </div>
  );
}

