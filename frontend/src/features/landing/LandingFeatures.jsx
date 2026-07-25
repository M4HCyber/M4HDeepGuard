import { motion } from "framer-motion";
import { Video, AudioLines, Eye, FileDown, History, ShieldAlert } from "lucide-react";
import { Card } from "../../components/ui/Card";

const FEATURES = [
  {
    icon: Video,
    title: "Video deepfake detection",
    description:
      "EfficientNet-B4 with temporal aggregation analyzes faces across sampled frames to catch blending artifacts and inconsistencies.",
  },
  {
    icon: AudioLines,
    title: "Voice clone detection",
    description:
      "CNN-LSTM models MFCC and Mel-spectrogram features to flag synthetic speech and formant irregularities.",
  },
  {
    icon: Eye,
    title: "Explainable results",
    description:
      "Grad-CAM heatmaps and spectrogram visualizations show exactly what drove the verdict — not just a score.",
  },
  {
    icon: ShieldAlert,
    title: "Risk scoring",
    description: "A composite 0–100 risk score paired with confidence, so you know how much to trust each result.",
  },
  {
    icon: FileDown,
    title: "Branded PDF reports",
    description: "Generate professional, shareable reports for compliance, HR, or incident response teams.",
  },
  {
    icon: History,
    title: "Full analysis history",
    description: "Search, filter, and export every analysis you've run — pin the ones that matter.",
  },
];

export function LandingFeatures() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-6 py-24">
      <div className="text-center max-w-xl mx-auto mb-14">
        <h2 className="text-3xl font-bold text-ink">Built for the moment it matters</h2>
        <p className="text-ink-muted mt-3">
          Every feature is designed around one job: telling you, quickly and clearly, whether
          what you're looking at is real.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <Card className="p-6 h-full hover:border-brand-600/30 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-brand-600/15 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-brand-400" />
              </div>
              <h3 className="font-semibold text-ink">{f.title}</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">{f.description}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
