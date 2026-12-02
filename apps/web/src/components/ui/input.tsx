import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

import { cn } from "../../lib/cn.js";

/**
 * The text field.
 *
 * Two shapes. The `field` shape stands on its own: a label above it, a
 * border around it, the way a form in a page reads. The `row` shape is
 * one line of a bigger surface: no border, no visible label, the label
 * kept for the screen reader only. The search on a map is built from
 * rows, so the two places it holds are one object and not two boxes
 * inside a box.
 *
 * Every field carries a placeholder. The label names the field; the
 * placeholder says what to type, so an empty field is not a blank box.
 */
export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "placeholder"> & {
  label: string;
  /** Shown while the field is empty. Required, so a form cannot omit it. */
  placeholder: string;
  icon?: ReactNode | undefined;
  /** Rendered inside the field on the right, such as a clear button. */
  trailing?: ReactNode | undefined;
  /** A short hint under the field. */
  hint?: string | undefined;
  invalid?: boolean | undefined;
  /** `field` stands alone, `row` is one line of a surface. */
  variant?: "field" | "row" | undefined;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, label, icon, trailing, hint, invalid, variant = "field", id, placeholder, ...props },
  ref,
) {
  const inputId = id ?? `field-${props.name ?? label.replace(/\s+/g, "-").toLowerCase()}`;
  const describedBy = hint ? `${inputId}-hint` : undefined;

  if (variant === "row") {
    return (
      <div className={cn("flex min-w-0 flex-1 items-center gap-3", className)}>
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
        {icon ? <span className="shrink-0 text-ink-3">{icon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3"
          {...props}
        />
        {trailing ? <span className="shrink-0">{trailing}</span> : null}
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={inputId} className="m3-lm text-m3-on-surface-variant">
        {label}
      </label>
      <div
        className={cn(
          "m3-text-field flex min-h-[52px] items-center gap-2 rounded-m3-lg border px-4",
          "bg-m3-surface-low focus-within:rounded-m3-lgi",
          invalid
            ? "border-m3-error bg-m3-error-container/30 focus-within:border-m3-error"
            : "border-m3-outline-variant focus-within:border-m3-primary focus-within:bg-m3-surface-lowest",
          className,
        )}
      >
        {icon ? <span className="shrink-0 text-m3-on-surface-variant">{icon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={placeholder}
          className="m3-bl min-w-0 flex-1 bg-transparent text-m3-on-surface outline-none placeholder:text-m3-on-surface-variant/75"
          {...props}
        />
        {trailing ? <span className="shrink-0">{trailing}</span> : null}
      </div>
      {hint ? (
        <p id={describedBy} className="m3-bs text-m3-on-surface-variant">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
