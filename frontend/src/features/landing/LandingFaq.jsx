import { useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

const FAQS = [
  {
    q: "How accurate is deepfake detection?",
    a: "Detection accuracy depends heavily on the quality and diversity of training data. M4HDeepGuard is built with a production-grade pipeline architecture; deployments should be validated against your own use cases before relying on results for high-stakes decisions.",
  },
  {
    q: "What file formats are supported?",
    a: "Video: MP4, AVI, MOV. Audio: MP3, WAV, FLAC. Files up to 250MB are supported.",
  },
  {
    q: "How long does analysis take?",
    a: "Most files are analyzed in under a minute. Processing happens asynchronously, so you can navigate away and come back to your results.",
  },
  {
    q: "Is my uploaded media secure?",
    a: "Files are validated, stored outside the public web root, and access-controlled per account. You can delete any analysis and its associated files at any time.",
  },
  {
    q: "Can I use this for compliance or legal purposes?",
    a: "You can generate branded PDF reports for internal documentation. For legal or regulatory use, consult your compliance team about appropriate evidentiary standards.",
  },
];

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="max-w-3xl mx-auto px-6 py-24">
      <h2 className="text-3xl font-bold text-ink text-center mb-12">Frequently asked questions</h2>
      <div className="space-y-3">
        {FAQS.map((faq, i) => (
          <div key={faq.q} className="rounded-2xl border border-base-border bg-base-elevated overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              aria-expanded={openIndex === i}
            >
              <span className="font-medium text-ink text-sm">{faq.q}</span>
              <ChevronDown
                className={clsx(
                  "h-4 w-4 text-ink-faint transition-transform shrink-0 ml-4",
                  openIndex === i && "rotate-180"
                )}
              />
            </button>
            <div
              className={clsx(
                "grid transition-all duration-200",
                openIndex === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-4 text-sm text-ink-muted leading-relaxed">{faq.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
