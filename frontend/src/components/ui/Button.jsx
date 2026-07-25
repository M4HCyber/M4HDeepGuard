import { forwardRef } from "react";
import clsx from "clsx";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-500 shadow-glow active:bg-brand-700 disabled:hover:bg-brand-600",
  secondary:
    "bg-base-elevated text-ink border border-base-border hover:bg-veil/5 active:bg-veil/10",
  ghost: "bg-transparent text-ink hover:bg-veil/5 active:bg-veil/10",
  danger: "bg-danger text-white hover:bg-red-500 active:bg-red-700",
  outline:
    "bg-transparent border border-brand-600/50 text-brand-300 hover:bg-brand-600/10",
};

const SIZES = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

const Button = forwardRef(function Button(
  {
    as: Component = "button",
    variant = "primary",
    size = "md",
    isLoading = false,
    leftIcon = null,
    rightIcon = null,
    className,
    children,
    disabled,
    ...props
  },
  ref
) {
  return (
    <Component
      ref={ref}
      disabled={disabled || isLoading}
      className={clsx(
        "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-150",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-base",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </Component>
  );
});

export default Button;
