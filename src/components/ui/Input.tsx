import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

const baseField =
  "w-full rounded-md border border-bunker-border bg-bunker-panel px-3 py-2 text-sm text-bunker-text placeholder:text-bunker-muted focus:border-bunker-accent focus:outline-none focus:ring-1 focus:ring-bunker-accent";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, className = "", id, ...rest },
  ref,
) {
  const fieldId = id ?? rest.name;
  return (
    <label htmlFor={fieldId} className="block space-y-1">
      {label && (
        <span className="text-xs font-semibold uppercase tracking-wide text-bunker-muted">
          {label}
        </span>
      )}
      <input ref={ref} id={fieldId} className={`${baseField} ${className}`} {...rest} />
    </label>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, className = "", id, rows = 3, ...rest },
  ref,
) {
  const fieldId = id ?? rest.name;
  return (
    <label htmlFor={fieldId} className="block space-y-1">
      {label && (
        <span className="text-xs font-semibold uppercase tracking-wide text-bunker-muted">
          {label}
        </span>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        className={`${baseField} resize-y ${className}`}
        {...rest}
      />
    </label>
  );
});
