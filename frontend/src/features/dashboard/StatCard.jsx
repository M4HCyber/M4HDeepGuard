import clsx from "clsx";
import { Card } from "../../components/ui/Card";

export function StatCard({ label, value, icon: Icon, accent = "brand", trend }) {
  const accentClasses = {
    brand: "bg-brand-600/15 text-brand-400",
    safe: "bg-safe/15 text-safe",
    danger: "bg-danger/15 text-danger",
    neutral: "bg-veil/5 text-ink-muted",
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-ink-muted">{label}</p>
          <p className="text-3xl font-bold text-ink mt-1.5 font-mono">{value}</p>
          {trend && <p className="text-xs text-ink-faint mt-1">{trend}</p>}
        </div>
        <div className={clsx("h-10 w-10 rounded-xl flex items-center justify-center shrink-0", accentClasses[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
