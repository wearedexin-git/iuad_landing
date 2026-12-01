import teaserVideoUrl from "../../assets/video/VIDEO_MASTER_IUAD_teaser.mp4";
import openDayConfig from "../config/openday-config.json";

const IS_ORIENTAMENTO_GLOBAL = openDayConfig.is_orientamento === true;

export function TeaserBlock({ onBookClick: _onBookClick }: { onBookClick: () => void }) {
  const externalLandingUrl =
    "https://www.accademiamoda.it/corso/il-master-di-i-livello-in-content-creation-storytelling-e-produzione-digitale/";
  const sectionBg = IS_ORIENTAMENTO_GLOBAL ? "bg-[#e7b3a8]" : "bg-white";

  return (
    <section className={`relative ${sectionBg} py-16 md:py-24 overflow-hidden`}>
      <div className="flex flex-col items-center gap-8 md:gap-10 max-w-[1120px] mx-auto text-center max-[1120px]:px-4 w-full">
        <div className="flex flex-col gap-6">
          <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
            Guarda il Master Teaser
          </h2>
          <p className="font-sarabun font-light text-[20px] md:text-[24px] lg:text-[28px] text-[#201f1f] leading-[1.4]">
            Esplora gli spazi dei nostri laboratori, lo stile d&apos;insegnamento e un assaggio della sinergia tra docenti accademici e il team creativo The Jackal.
          </p>
        </div>

        <div className="relative w-full aspect-video rounded-[12px] overflow-hidden border-2 border-[#ca352d] bg-[#201f1f]">
          <video
            className="absolute inset-0 w-full h-full object-cover"
            controls
            playsInline
            preload="metadata"
          >
            <source src={teaserVideoUrl} type="video/mp4" />
          </video>
        </div>

        <a
          href={externalLandingUrl}
          target="_blank"
          rel="noreferrer"
          className="bg-[#201f1f] hover:bg-white transition-colors duration-200 text-white hover:text-[#201f1f] cursor-pointer flex items-center justify-center px-6 py-3.5 md:px-8 md:py-5 rounded-full active:scale-[0.98]"
        >
          <span className="font-tiempos text-lg md:text-[26px] whitespace-nowrap leading-none">
            Scopri di più
          </span>
        </a>
      </div>
    </section>
  );
}
