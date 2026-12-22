export function EmptyState({
  title = "No records found",
  description = "There are no items to display right now.",
  action = null,
  className = "",
}) {
  return (
    <div
      className={`bg-surface border border-mist rounded-md px-6 py-12 text-center ${className}`}
    >
      <h3 className="text-base font-semibold text-navy">{title}</h3>
      <p className="mt-1.5 text-sm text-charcoal max-w-md mx-auto">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

