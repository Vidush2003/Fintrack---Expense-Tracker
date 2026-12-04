import { useId } from "react";

export default function Select({ label, error, children, className = "", id: providedId, ...props }) {
  const autoId = useId();
  const id = providedId || autoId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold tracking-wide text-ink/85 uppercase">
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-lg border bg-paper px-3.5 py-2.5 text-sm text-ink transition-colors duration-150 ${
          error
            ? "border-crimson-deep focus:border-crimson-deep"
            : "border-hairline hover:border-ink/30 focus:border-emerald-deep"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p role="alert" className="text-xs font-medium text-crimson-deep">
          {error}
        </p>
      )}
    </div>
  );
}
