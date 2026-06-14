import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { ProofMarquee } from "./components/ProofMarquee";
import { Problem } from "./components/Problem";
import { Shift } from "./components/Shift";
import { SystemSection } from "./components/SystemSection";
import { Results } from "./components/Results";
import { CaseStudies } from "./components/CaseStudies";
import { Testimonials } from "./components/Testimonials";
import { Offer } from "./components/Offer";
import { Guarantee } from "./components/Guarantee";
import { Process } from "./components/Process";
import { Team } from "./components/Team";
import { FinalCTA } from "./components/FinalCTA";
import { Footer } from "./components/Footer";
import { StickyMobileCTA } from "./components/StickyMobileCTA";

export default function Scale51Page() {
  return (
    <main className="s51 bg-p-cream">
      <Nav />
      <div id="scroll-container" className="h-dvh snap-y snap-mandatory overflow-y-scroll scroll-smooth">
        <Hero />
        <ProofMarquee />
        <Problem />
        <Shift />
        <SystemSection />
        <Results />
        <CaseStudies />
        <Testimonials />
        <Offer />
        <Guarantee />
        <Process />
        <Team />
        <FinalCTA />
        <Footer />
      </div>
      <StickyMobileCTA />
    </main>
  );
}
