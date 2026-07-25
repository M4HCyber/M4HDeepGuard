import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Menu, X } from "lucide-react";
import Button from "../../components/ui/Button";
import { ThemeToggle } from "../../components/ui/ThemeToggle";
import { useMotionStore } from "../../store/motionStore";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#workflow", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export function LandingNavbar() {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduceMotion = useMotionStore((s) => s.reduceMotion);

  // Close the mobile menu on resize past the breakpoint, and lock body
  // scroll while it's open so the page doesn't scroll behind it.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-veil/5 bg-base/70 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <ShieldCheck className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-bold text-ink">M4HDeepGuard</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-ink-muted">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-ink transition-colors">
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Button as={Link} to="/login" variant="ghost" size="sm">
            Sign in
          </Button>
          <Button as={Link} to="/register" size="sm">
            Get started
          </Button>
        </div>

        {/* Mobile: compact CTA + hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <Button as={Link} to="/register" size="sm">
            Get started
          </Button>
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="h-9 w-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-veil/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden border-t border-base-border bg-base overflow-hidden"
          >
            <nav className="px-4 sm:px-6 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-ink-muted hover:text-ink hover:bg-veil/5 transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="flex items-center justify-between px-3 py-3 mt-2 border-t border-base-border">
                <span className="text-sm text-ink-muted">Theme</span>
                <ThemeToggle />
              </div>
              <Button as={Link} to="/login" variant="secondary" className="w-full mt-1" onClick={closeMenu}>
                Sign in
              </Button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
