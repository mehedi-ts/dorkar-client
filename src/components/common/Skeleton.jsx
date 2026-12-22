export function Skeleton({ className = "", ...props }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-mist/70 rounded-sm animate-pulse ${className}`}
      {...props}
    />
  );
}

