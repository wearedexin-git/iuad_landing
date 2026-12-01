import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { FirstDescription } from "./components/FirstDescription";
import { AnchorLinks } from "./components/AnchorLinks";
import { PercorsoSelezione } from "./components/PercorsoSelezione";
//import { Scadenze } from "./components/Scadenze";
import { CandidaturaForm } from "./components/CandidaturaForm";
import { RichiestaBorsaStudio } from "./components/RichiestaBorsaStudio";
import { FormBlock } from "./components/FormBlock";
import { PreFooter } from "./components/PreFooter";

export default function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection onBookClick={() => {}} />
        <FirstDescription />
        <PercorsoSelezione />
        {/* <Scadenze /> */}
        <RichiestaBorsaStudio />
        <CandidaturaForm />
        <PreFooter />
        <FormBlock />
      </main>

      <div className="lg:hidden">
        <AnchorLinks variant="mobile" />
      </div>
    </div>
  );
}
