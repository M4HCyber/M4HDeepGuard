import clsx from "clsx";

const VARIANTS = {
  safe: "bg-safe/15 text-safe border-safe/30",
  danger: "bg-danger/15 text-danger border-danger/30",
  neutral: "bg-veil/5 text-ink-muted border-veil/10",
  brand: "bg-brand-600/15 text-brand-300 border-brand-600/30",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  // Fully opaque — for ribbon/tag badges that sit ON TOP of another
  // element's edge (e.g. a "Most popular" tag straddling a card border).
  // The translucent variants above are for status pills that sit calmly
  // inside a card; a translucent badge overlapping a border lets that
  // border line bleed through and looks broken.
  solid: "bg-brand-600 text-white border-brand-600",
};

export function Badge({ variant = "neutral", className, children, ...props }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
