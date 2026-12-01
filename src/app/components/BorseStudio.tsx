import { CTAButton } from "./CTAButton";

const BORSE_ITEMS = [
  { count: 7, amount: "4.000" },
  { count: 15, amount: "3.000" },
  { count: 12, amount: "2.000" },
  { count: 46, amount: "1.000" },
] as const;

export function BorseStudio({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-white py-16 md:py-24 px-5 md:px-10 overflow-hidden">
      <div className="max-w-[1200px] mx-auto flex flex-col items-center gap-10 md:gap-14">
        <div className="flex flex-col items-center gap-4 md:gap-6 text-center">
          <h2 className="font-tiempos font-bold text-[36px] md:text-[52px] lg:text-[64px] text-landing-primary leading-[1.1]">
            Le 80 Borse di Studio
          </h2>
          <p className="font-sarabun font-normal text-[18px] md:text-[22px] lg:text-[26px] text-landing-primary leading-[1.4]">
            Un&apos;<b>opportunità concreta</b> per sostenere il tuo talento per l&apos;<b>anno
           accademico 2026/2027</b>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 w-full">
          {BORSE_ITEMS.map((item) => (
            <div
              key={item.amount}
              className="bg-landing-secondary rounded-2xl flex flex-col items-center justify-center py-8 md:py-8 px-4"
            >
              <span className="font-tiempos font-bold text-[56px] md:text-[68px] lg:text-[80px] text-landing-primary leading-none mb-1">
                {item.count}
              </span>
              <span className="font-sarabun font-bold text-[28px] md:text-[28px] tracking-[0px] text-landing-primary uppercase mb-2">
                BORSE
              </span>
              <span className="font-tiempos font-bold text-[26px] md:text-[26px] bg-landing-primary text-white px-5 py-2.5 rounded-full leading-none">
                da {item.amount}€
              </span>
            </div>
          ))}
        </div>

        <CTAButton text="Richiedi informazioni" onClick={onBookClick} />
      </div>
    </section>
  );
}
