export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-subtle ${className}`} aria-hidden="true" />;
}
