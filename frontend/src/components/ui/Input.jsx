import { forwardRef } from "react";
import clsx from "clsx";

export const Input = forwardRef(function Input(
  { className, error, leftIcon, rightIcon, ...props },
  ref
) {
  return (
    <div className="relative">
      {leftIcon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
          {leftIcon}
        </span>
      )}
      <input
        ref={ref}
        className={clsx(
          "w-full h-11 rounded-xl bg-base-surface border text-sm text-ink placeholder:text-ink-faint",
          "px-3.5 transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:border-brand-500",
          leftIcon && "pl-10",
          rightIcon && "pr-10",
          error ? "border-danger" : "border-base-border hover:border-veil/20",
          className
        )}
        aria-invalid={!!error}
        {...props}
      />
      {rightIcon && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint">
          {rightIcon}
        </span>
      )}
    </div>
  );
});

export function Label({ className, children, required, ...props }) {
  return (
    <label className={clsx("block text-sm font-medium text-ink mb-1.5", className)} {...props}>
      {children}
      {required && <span className="text-danger ml-0.5">*</span>}
    </label>
  );
}

export function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs text-danger">{children}</p>;
}
