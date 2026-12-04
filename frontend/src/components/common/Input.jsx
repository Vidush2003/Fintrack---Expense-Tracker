import { useId } from "react";

export default function Input({
  label,
  error,
  hint,
  rightElement,
  className = "",
  id: providedId,
  ...props
}) {
  const autoId = useId();
  const id = providedId || autoId;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold tracking-wide text-ink/85 uppercase">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`w-full rounded-lg border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors duration-150 ${
            rightElement ? "pr-10" : ""
          } ${
            error
              ? "border-crimson-deep focus:border-crimson-deep"
              : "border-hairline hover:border-ink/30 focus:border-emerald-deep"
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-crimson-deep">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
