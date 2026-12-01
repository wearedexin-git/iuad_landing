import openDayConfig from "../config/openday-config.json";
import { CTAButton } from "./CTAButton";

const IS_ORIENTAMENTO_GLOBAL = openDayConfig.is_orientamento === true;

export function SperimentareBlock({ onBookClick }: { onBookClick: () => void }) {
  const sectionBg = IS_ORIENTAMENTO_GLOBAL ? "bg-white" : "bg-[#e7b3a8]";

  return (
    <section className={`relative ${sectionBg} py-16 md:py-24 overflow-hidden`}>
      <div className="flex flex-col items-center gap-8 md:gap-10 max-w-[1120px] mx-auto text-center max-[1120px]:px-4">
        <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
          Sperimentare e lavorare
          <br />
          per apprendere
        </h2>

        <p className="font-sarabun font-light text-[20px] md:text-[24px] lg:text-[28px] text-[#201f1f] leading-[1.4]">
          In <span className="font-bold">IUAD</span> poniamo{" "}
          <span className="font-bold">l&apos;esperienza pratica al centro di tutto.</span>{" "}
          Parti dalla teoria e passi subito alla pratica nei nostri laboratori, lavorando su brief reali. In più, hai{" "}
          <span className="font-bold">100 ore di tirocinio incluse</span> nel percorso per metterti alla prova.
        </p>

        <CTAButton onClick={onBookClick} />
      </div>
    </section>
  );
}
