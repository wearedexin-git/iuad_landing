import { CTAButton } from "./CTAButton";

const profiles = [
  "Digital Content Creator",
  "Social Media Strategist & Format Designer",
  "Autore e Scriptwriter per il Web",
  "Regista e Videomaker Digital",
  "Video Editor & Post-production Specialist",
  "Branded Content Specialist",
];

export function ProfilesBlock({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-[#e7b3a8] py-16 md:py-24 overflow-hidden">
      <div className="flex flex-col xl:flex-row items-start gap-12 xl:gap-16 px-5 md:px-10 justify-center xl:px-[calc(8.33%+35px)]">
        {/* Colonna sinistra */}
        <div className="flex flex-col gap-8 md:gap-10 w-full xl:w-[40%] xl:max-w-[480px] shrink-0">
          <div className="flex flex-col gap-6">
            <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
              Il tuo futuro professionale:
            </h2>
            <p className="font-sarabun font-light text-[20px] md:text-[24px] lg:text-[28px] text-[#201f1f] leading-[1.4]">
            Il Master forma {" "}
              <span className="font-bold">
                figure professionali ibride
              </span>
              , capaci di unire visione strategica e competenze tecniche operative per il mercato dei media contemporanei.
            </p>
          </div>
          <CTAButton onClick={onBookClick} className="self-start" />
        </div>

        {/* Griglia profili */}
        <div className="w-full xl:flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 lg:gap-6">
          {profiles.map((profile) => (
            <div
              key={profile}
              className="bg-white rounded-[16px] md:rounded-[20px] p-6 md:p-8 flex items-center min-h-[100px] md:min-h-[120px]"
            >
              <p className="font-sarabun font-light text-[18px] md:text-[22px] lg:text-[24px] text-[#ca352d] leading-[1.3]">
                {profile}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
