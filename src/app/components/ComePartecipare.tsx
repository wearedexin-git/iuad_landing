import { CTAButton } from "./CTAButton";
import bandoPdf from "../../assets/LAST-CALL-bando-best80-26_ITA.pdf";

const BANDO_FILENAME = "LAST-CALL-bando-best80-26_ITA.pdf";
const STEPS = [
  {
    number: "01",
    title: "Scarica e compila",
    description:
      "Scarica il bando tramite il form e compila il modulo di partecipazione online.",
  },
  {
    number: "02",
    title: "Crea il tuo progetto",
    description:
      'Realizza un progetto creativo sul tema: "Come ti vedi tra 10 anni? Racconta il tuo lavoro ideale".',
  },
  {
    number: "03",
    title: "Invia i documenti",
    description:
      "Invia il tuo progetto, la copia dell'ISEEU e un documento d'identità valido.",
  },
  {
    number: "04",
    title: "La selezione",
    description: "Valuteremo: Creatività, Merito scolastico e fascia ISEE.",
  },
] as const;

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="relative min-h-0 md:min-h-[180px]">
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 font-tiempos font-bold text-[72px] md:text-[96px] lg:text-[112px] text-landing-primary/10 leading-none select-none pointer-events-none"
      >
        {number}
      </span>
      <div className="relative z-10 flex flex-col gap-0 md:gap-0 pt-2 md:pt-3 md:px-1 lg:px-1">
        <h3 className="font-tiempos font-bold text-[22px] md:text-[26px] lg:text-[30px] text-landing-primary leading-[1.2]">
          {title}
        </h3>
        <p className="font-sarabun font-normal text-[15px] md:text-[16px] lg:text-[18px] text-landing-primary leading-[1.5]">
          {description}
        </p>
      </div>
    </div>
  );
}

export function ComePartecipare() {
  return (
    <section className="relative bg-white py-16 md:py-24 px-5 md:px-10 overflow-hidden">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-8 md:gap-12 lg:gap-14 xl:gap-16 items-start">
        <div className="flex flex-col gap-8 md:gap-10 w-full min-w-0">
          <div className="flex flex-col gap-4 md:gap-5 w-full">
            <h2 className="font-tiempos font-bold text-[36px] md:text-[48px] lg:text-[56px] text-landing-primary leading-[1.05]">
              Come
              <br />
              Partecipare
            </h2>
            <p className="font-sarabun font-normal text-[16px] md:text-[18px] lg:text-[20px] text-landing-primary leading-[1.5]">
              Il processo di selezione è studiato per premiare la creatività e
              sostenere il merito. Segui questi 4 semplici step.
            </p>
          </div>
          <CTAButton
            text="Scarica il bando"
            href={bandoPdf}
            download={BANDO_FILENAME}
            className="self-start"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-10 md:gap-12 lg:gap-x-12 lg:gap-y-14 min-w-0">
          {STEPS.map((step) => (
            <StepCard
              key={step.number}
              number={step.number}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
