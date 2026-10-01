import { Star } from "lucide-react";
import { Card } from "../../components/ui/Card";

const TESTIMONIALS = [
  {
    quote:
      "We caught a cloned-voice vishing attempt against our finance team within a minute of upload. This tool paid for itself on day one.",
    name: "Assoc. Proff. Farouq L Gambo",
    role: "Head of Security, fintech scale-up",
  },
  {
    quote:
      "As an investigative journalist, verifying source footage used to take hours of manual review. Now it's part of my standard workflow.",
    name: "Dr. Ayuba John",
    role: "Independent investigative journalist",
  },
  {
    quote:
      "The Grad-CAM visualization is what sold our compliance team — they wanted to see the 'why,' not just a score.",
    name: "Malama Naja'atu Basiru Sunusi",
    role: "Compliance Lead, regional bank",
  },
];

export function LandingTestimonials() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-24">
      <div className="text-center max-w-xl mx-auto mb-14">
        <h2 className="text-3xl font-bold text-ink">Trusted by security-conscious teams</h2>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {TESTIMONIALS.map((t) => (
          <Card key={t.name} className="p-6">
            <div className="flex gap-0.5 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-brand-400 text-brand-400" />
              ))}
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">"{t.quote}"</p>
            <div className="mt-5">
              <p className="text-sm font-semibold text-ink">{t.name}</p>
              <p className="text-xs text-ink-faint">{t.role}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
