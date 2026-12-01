import { CTAButton } from "./CTAButton";

const AULE = [
  /*
  {
    name: "Andrea Leone",
    aula: "Aula produzione",
    body: (
      <>
        <span className="font-bold">Production Manager</span>, specializzato nella direzione
        strategica e operativa del set.{" "}
        <span className="font-bold">Sei curioso di scoprire come si gestisce un set?</span> Non
        perderti l&apos;intervento: &quot;Metodologie di produzione audiovisiva: dalla
        pianificazione alla gestione del set&quot;
      </>
    ),
  },
  */
  {
    name: "Giuseppe Casciano",
    aula: "Aula editing, post produzione & vfx",
    body: (
      <>
        <span className="font-bold">Senior Video Editor e VFX Artist</span>, mago degli effetti
        visivi del montaggio.{" "}
        <span className="font-bold">Sei affascinato dagli effetti speciali?</span> Segui
        l&apos;appuntamento: &quot;Tecniche di post-produzione e VFX: il montaggio e gli effetti
        visivi nell&apos;era digitale&quot;.
      </>
    ),
  },
  {
    name: "Livia Iacolare",
    aula: "Aula Comunicazione",
    body: (
      <>
        <span className="font-bold">Digital Strategist</span> ed esperta di Content Marketing. Ha
        lavorato per Meta e Twitter.{" "}
        <span className="font-bold">Vuoi capire come si pianifica una comunicazione efficace?</span>{" "}
        Scopri le best practice nell&apos;intervento: &quot;Strategie di comunicazione e
        distribuzione&quot;.
      </>
    ),
  },
] as const;

export function CosaFaremo({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-white py-16 md:py-24 overflow-hidden">
      <div className="flex flex-col items-center gap-4 md:gap-6 max-w-[1120px] mx-auto max-[1120px]:px-4 text-center">
        <div className="flex flex-col gap-4 md:gap-6 items-center w-full">
          <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
            Cosa faremo all&apos;OpenDay
          </h2>
          <p className="font-sarabun font-light text-[length:calc(20px-2pt)] md:text-[length:calc(24px-2pt)] lg:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.45] max-w-[1100px]">
            Ti aspettiamo nelle sedi dell&apos;
            <span className="font-bold">Accademia</span> per conoscere il progetto{" "}
            <span className="font-bold">The Jackal Academy</span> e il programma del{" "}
            <span className="font-bold">Master.</span>
          </p>
        </div>

        <div className="flex flex-col gap-5 md:gap-6 w-full text-left">
          {/* Presentazione */}
          <article className="rounded-[16px] border border-[#201f1f] bg-white px-5 py-6 md:px-8 md:py-8">
            {/*
            <p className="font-sarabun text-[length:calc(20px-2pt)] md:text-[length:calc(24px-2pt)] lg:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.4] mb-2">
              Ore <span className="font-bold">10:00</span>
            </p>
            */}
            <h3 className="font-tiempos text-[length:calc(28px-2pt)] md:text-[length:calc(36px-2pt)] lg:text-[length:calc(42px-2pt)] text-[#ca352d] leading-[1.1] mb-2">
              Presentazione
            </h3>
            <p className="font-sarabun font-light text-[length:calc(20px-2pt)] md:text-[length:calc(24px-2pt)] lg:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.5]">
              Partecipando all&apos;evento incontrerai{" "}
              <span className="font-bold">Vincenzo Piscopo</span>, CEO The Jackal ed
              esperto nello sviluppo di brand editoriali di successo, e{" "}
              <span className="font-bold">Fabio Balsamo</span>, attore, autore ed esperto di
              storytelling e linguaggio virale. Insieme a loro scoprirai il progetto{" "}
              <span className="font-bold">The Jackal Academy</span>,{" "}
              <span className="font-bold">un percorso d&apos;eccellenza</span> che unisce
              rigore accademico di <span className="font-bold">IUAD</span> ed esperienza sul campo
              del collettivo più famoso di Italia.
            </p>
          </article>

          {/* Orientamento in aula */}
          <article className="rounded-[16px] border border-[#201f1f] bg-white px-5 py-6 md:px-8 md:py-8">
            <p className="font-sarabun text-[length:calc(20px-2pt)] md:text-[length:calc(24px-2pt)] lg:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.4] mb-2">
            <span className="font-bold">Aule tematiche</span> {/* ore <span className="font-bold">11:30</span> */}
            </p>
            <h3 className="font-tiempos text-[length:calc(28px-2pt)] md:text-[length:calc(36px-2pt)] lg:text-[length:calc(42px-2pt)] text-[#ca352d] leading-[1.1] mb-2">
              Orientamento in aula
            </h3>
            <p className="font-sarabun font-light text-[length:calc(20px-2pt)] md:text-[length:calc(24px-2pt)] lg:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.5] mb-6">
              Dopo la presentazione avrai la possibilità di incontrare i docenti in base alla
              tematica più adatta alle tue inclinazioni.
            </p>

            <div className="flex flex-col gap-6">
              {AULE.map((item) => (
                <div key={item.name} className="flex flex-col">
                  <p className="font-sarabun font-bold text-[length:calc(28px-2pt)] md:text-[length:calc(32px-2pt)] text-[#ca352d] leading-[1.3]">
                    {item.name}
                  </p>
                  <p className="font-sarabun font-light text-[length:calc(20px-2pt)] md:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.3]">
                    {item.aula}
                  </p>
                  <p className="font-sarabun font-light text-[length:calc(20px-2pt)] md:text-[length:calc(28px-2pt)] text-[#201f1f] leading-[1.5] mt-2">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>

        <CTAButton onClick={onBookClick} />
      </div>
    </section>
  );
}
