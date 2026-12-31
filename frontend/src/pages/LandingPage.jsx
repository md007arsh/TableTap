import { Navbar } from '../components/landing/Navbar.jsx';
import { Footer } from '../components/landing/Footer.jsx';
import { Hero } from '../components/landing/Hero.jsx';
import { ProblemSolution } from '../components/landing/ProblemSolution.jsx';
import { Features } from '../components/landing/Features.jsx';
import { Benefits } from '../components/landing/Benefits.jsx';
import { HowItWorks } from '../components/landing/HowItWorks.jsx';
import { CtaSection } from '../components/landing/CtaSection.jsx';

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ProblemSolution />
        <Features />
        <Benefits />
        <HowItWorks />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
