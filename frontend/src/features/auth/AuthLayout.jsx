import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useMotionStore } from "../../store/motionStore";

export default function AuthLayout({ title, subtitle, children }) {
  const reduceMotion = useMotionStore((s) => s.reduceMotion);

  return (
    <div className="min-h-screen bg-base bg-mesh-gradient flex items-center justify-center px-4 py-12">
      <Helmet>
        <title>{title} — M4HDeepGuard</title>
      </Helmet>
      <motion.div
        className="w-full max-w-md"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-ink text-lg">M4HDeepGuard</span>
        </Link>

        <div className="glass border border-base-border rounded-3xl p-8 shadow-card">
          <h1 className="text-xl font-bold text-ink text-center">{title}</h1>
          {subtitle && (
            <p className="text-sm text-ink-muted text-center mt-1.5">{subtitle}</p>
          )}
          <div className="mt-6">{children}</div>
        </div>
      </motion.div>
    </div>
  );
}
