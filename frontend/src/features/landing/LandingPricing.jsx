import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Card } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    period: "/mo",
    description: "For individuals verifying media occasionally.",
    features: ["10 analyses / month", "Video & audio detection", "Basic PDF reports", "7-day history"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Professional",
    price: "$49",
    period: "/mo",
    description: "For journalists, investigators, and security teams.",
    features: [
      "500 analyses / month",
      "Priority processing queue",
      "Full explainability (Grad-CAM / MFCC)",
      "Unlimited history & CSV export",
      "Team collaboration",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For financial institutions and large organizations.",
    features: [
      "Unlimited analyses",
      "Custom model versioning",
      "Admin & audit controls",
      "SSO & dedicated support",
      "On-prem deployment option",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

export function LandingPricing() {
  return (
    <section id="pricing" className="bg-base-surface/40 border-y border-veil/5 py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-ink">Simple, transparent pricing</h2>
          <p className="text-ink-muted mt-3">Demo pricing for illustration — start free, upgrade anytime.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              className={`p-7 relative ${plan.highlighted ? "border-brand-600/50 shadow-glow scale-[1.02]" : ""}`}
            >
              {plan.highlighted && (
                <Badge variant="solid" className="absolute -top-3 left-1/2 -translate-x-1/2 shadow-lg">
                  Most popular
                </Badge>
              )}
              <h3 className="font-semibold text-ink">{plan.name}</h3>
              <p className="text-sm text-ink-muted mt-1">{plan.description}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-ink">{plan.price}</span>
                <span className="text-ink-faint text-sm">{plan.period}</span>
              </div>
              <ul className="mt-6 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-ink-muted">
                    <Check className="h-4 w-4 text-safe shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                as={Link}
                to="/register"
                variant={plan.highlighted ? "primary" : "secondary"}
                className="w-full mt-7"
              >
                {plan.cta}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
