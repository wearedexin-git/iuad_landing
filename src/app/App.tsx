import { useCallback } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Header } from "./components/Header";
import { BackToTopBTN } from "./components/BackToTopBTN";
import { HeroSection } from "./components/HeroSection";
import { CoppiaCreativaBlock } from "./components/CoppiaCreativaBlock";
import { ProfilesBlock } from "./components/ProfilesBlock";
import { SperimentareBlock } from "./components/SperimentareBlock";
import { TeaserBlock } from "./components/TeaserBlock";
import { CosaFaremo } from "./components/CosaFaremo";
import { AgevolazioneBlock } from "./components/AgevolazioneBlock";
import { DocentiBlock } from "./components/DocentiBlock";
import { Footer } from "./components/Footer";
import openDayConfig from "./config/openday-config.json";

const IS_ORIENTAMENTO_GLOBAL = openDayConfig.is_orientamento === true;

export default function App() {
  const scrollToForm = useCallback(() => {
    const formSection = document.getElementById("form-section");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#e7b3a8] overflow-x-hidden">
        <Header onBookClick={scrollToForm} />
        <BackToTopBTN />
        <main>
          <HeroSection onBookClick={scrollToForm} />
          {!IS_ORIENTAMENTO_GLOBAL ? (
            <>
              <CosaFaremo onBookClick={scrollToForm} />
              <DocentiBlock onBookClick={scrollToForm} />
              <CoppiaCreativaBlock onBookClick={scrollToForm} />
              <ProfilesBlock onBookClick={scrollToForm} />
              <AgevolazioneBlock onBookClick={scrollToForm} />
              <SperimentareBlock onBookClick={scrollToForm} />
              <TeaserBlock onBookClick={scrollToForm} />
            </>
          ) : (
            <>
              <CoppiaCreativaBlock onBookClick={scrollToForm} />
              <ProfilesBlock onBookClick={scrollToForm} />
              <AgevolazioneBlock onBookClick={scrollToForm} />
              <DocentiBlock onBookClick={scrollToForm} />
              <SperimentareBlock onBookClick={scrollToForm} />
              <TeaserBlock onBookClick={scrollToForm} />
            </>
          )}
          <Footer />
        </main>
      </div>
    </ErrorBoundary>
  );
}
