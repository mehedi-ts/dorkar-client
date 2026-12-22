import { Button } from "./Button";

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  className = "",
}) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-mist text-xs text-charcoal ${className}`}
    >
      <p>
        Page <span className="font-semibold text-navy">{currentPage}</span> of{" "}
        <span className="font-semibold text-navy">{totalPages}</span> (
        {totalItems} total)
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

