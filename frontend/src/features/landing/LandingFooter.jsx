import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Send, Twitter, Linkedin, Github } from "lucide-react";
import { Input } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import toast from "react-hot-toast";

export function LandingNewsletter() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("Thanks for subscribing! We'll keep you posted.");
    setEmail("");
  };

  return (
    <section className="max-w-4xl mx-auto px-6 py-16">
      <div className="rounded-3xl border border-brand-600/30 bg-brand-600/5 p-10 text-center">
        <h2 className="text-2xl font-bold text-ink">Stay ahead of synthetic media threats</h2>
        <p className="text-ink-muted mt-2 max-w-md mx-auto">
          Get occasional updates on new detection capabilities and social engineering defense tips.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto mt-6">
          <Input
            type="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" leftIcon={<Send className="h-4 w-4" />}>
            Subscribe
          </Button>
        </form>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-veil/5 py-12">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between gap-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-brand-600 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-ink text-sm">M4HDeepGuard</span>
          </div>
          <p className="text-xs text-ink-faint mt-3 max-w-xs">
            AI-Powered Deepfake Voice &amp; Video Detection for Social Engineering Defense.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" aria-label="Twitter" className="text-ink-faint hover:text-ink">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="#" aria-label="LinkedIn" className="text-ink-faint hover:text-ink">
              <Linkedin className="h-4 w-4" />
            </a>
            <a href="#" aria-label="GitHub" className="text-ink-faint hover:text-ink">
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-8 text-sm">
          <div>
            <p className="font-medium text-ink mb-3">Product</p>
            <ul className="space-y-2 text-ink-faint">
              <li><a href="#features" className="hover:text-ink">Features</a></li>
              <li><a href="#pricing" className="hover:text-ink">Pricing</a></li>
              <li><Link to="/register" className="hover:text-ink">Get started</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-ink mb-3">Company</p>
            <ul className="space-y-2 text-ink-faint">
              <li><a href="#" className="hover:text-ink">About</a></li>
              <li><a href="#" className="hover:text-ink">Blog</a></li>
              <li><a href="#" className="hover:text-ink">Contact</a></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-ink mb-3">Legal</p>
            <ul className="space-y-2 text-ink-faint">
              <li><a href="#" className="hover:text-ink">Privacy</a></li>
              <li><a href="#" className="hover:text-ink">Terms</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-6 mt-10 pt-6 border-t border-veil/5">
        <p className="text-xs text-ink-faint">© 2026 M4HDeepGuard. All rights reserved.</p>
      </div>
    </footer>
  );
}
