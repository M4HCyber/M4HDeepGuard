const STATS = [
  ["$25.6B", "Lost to deepfake fraud globally (est.)"],
  ["<2s", "Average analysis time per file"],
  ["2", "AI model architectures (video + audio)"],
  ["24/7", "Always-on protection"],
];

export function LandingStats() {
  return (
    <section className="border-y border-veil/5 bg-base-surface/50">
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8">
        {STATS.map(([value, label]) => (
          <div key={label} className="text-center sm:text-left">
            <p className="text-2xl sm:text-3xl font-bold text-ink font-mono">{value}</p>
            <p className="text-xs text-ink-faint mt-1">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
