import { Helmet } from "react-helmet-async";
import { LandingNavbar } from "./LandingNavbar";
import { LandingHero } from "./LandingHero";
import { LandingStats } from "./LandingStats";
import { LandingFeatures } from "./LandingFeatures";
import { LandingWorkflow } from "./LandingWorkflow";
import { LandingTestimonials } from "./LandingTestimonials";
import { LandingPricing } from "./LandingPricing";
import { LandingFaq } from "./LandingFaq";
import { LandingNewsletter, LandingFooter } from "./LandingFooter";

export default function LandingPage() {
  return (
    <div className="bg-base min-h-screen">
      <Helmet>
        <title>M4HDeepGuard — AI Deepfake Voice & Video Detection</title>
        <meta
          name="description"
          content="Detect AI-generated deepfake voice and video before it becomes a social engineering attack. Explainable, fast, and built for security teams, journalists, and financial institutions."
        />
      </Helmet>
      <LandingNavbar />
      <LandingHero />
      <LandingStats />
      <LandingFeatures />
      <LandingWorkflow />
      <LandingTestimonials />
      <LandingPricing />
      <LandingFaq />
      <LandingNewsletter />
      <LandingFooter />
    </div>
  );
}
