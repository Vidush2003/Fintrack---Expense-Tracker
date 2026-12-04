import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-ink text-paper hover:bg-ink/90 border border-ink shadow-xs disabled:bg-ink/50",
  accent:
    "bg-emerald-deep text-paper hover:bg-emerald-deep/90 border border-emerald-deep shadow-xs disabled:opacity-50",
  secondary:
    "bg-paper text-ink border border-hairline hover:bg-subtle disabled:opacity-50",
  danger:
    "bg-crimson-deep text-paper hover:bg-crimson-deep/90 border border-crimson-deep disabled:opacity-50",
  ghost:
    "bg-transparent text-muted hover:text-ink hover:bg-subtle border border-transparent disabled:opacity-50",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2 text-sm rounded-lg gap-2",
  lg: "px-5 py-2.5 text-sm rounded-xl gap-2",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
