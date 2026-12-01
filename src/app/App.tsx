import { useCallback } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { BorseStudio } from "./components/BorseStudio";
import { Scadenza } from "./components/Scadenza";
import { ComePartecipare } from "./components/ComePartecipare";
import { CorsiList } from "./components/CorsiList";
import { PlusBlock } from "./components/PlusBlock";
import { StatsBlock } from "./components/StatsBlock";
import { TestimonialBlock } from "./components/TestimonialBlock";
import { Footer } from "./components/Footer";

export default function App() {
  const scrollToForm = useCallback(() => {
    const formSection = document.getElementById("form-section");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-landing-secondary overflow-x-hidden">
        <Header onBookClick={scrollToForm} />
        <main>
          <HeroSection onBookClick={scrollToForm} />
          <BorseStudio onBookClick={scrollToForm} />
          <Scadenza />
          <ComePartecipare />
          <CorsiList onBookClick={scrollToForm} />
          <PlusBlock onBookClick={scrollToForm} />
          <StatsBlock />
          <TestimonialBlock onBookClick={scrollToForm} />
          <Footer />
        </main>
      </div>
    </ErrorBoundary>
  );
}
