import { motion } from "framer-motion";
import { Upload, Cpu, FileCheck } from "lucide-react";

const STEPS = [
  {
    icon: Upload,
    title: "Upload your file",
    description: "Drag in a video or audio file — MP4, AVI, MOV, MP3, WAV, or FLAC, up to 250MB.",
  },
  {
    icon: Cpu,
    title: "AI analyzes it",
    description:
      "Our models extract frames or audio features and run them through detection architectures built for this exact problem.",
  },
  {
    icon: FileCheck,
    title: "Get a clear verdict",
    description: "See the verdict, confidence, risk score, and a visual explanation — then download a report if you need one.",
  },
];

export function LandingWorkflow() {
  return (
    <section id="workflow" className="bg-base-surface/40 border-y border-veil/5 py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-ink">From upload to verdict in three steps</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8 relative">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="relative text-center"
            >
              <div className="h-14 w-14 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-4 shadow-glow">
                <step.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold text-ink">{step.title}</h3>
              <p className="text-sm text-ink-muted mt-2 max-w-xs mx-auto leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
