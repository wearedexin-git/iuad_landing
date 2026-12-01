import { CTAButton } from "./CTAButton";

export function AgevolazioneBlock({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-white py-16 md:py-24 overflow-hidden">
      <div className="flex flex-col items-center gap-8 md:gap-10 max-w-[1120px] mx-auto text-center max-[1120px]:px-4">
        <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
          Studiare con noi
          <br />
          è più accessibile
        </h2>

        <p className="font-sarabun font-light text-[20px] md:text-[24px] lg:text-[28px] text-[#201f1f] leading-[1.4]">
          Puoi approfittare dell&apos;agevolazione <span className="font-bold">Early Bird</span> iscrivendoti entro il <span className="font-bold">30/10/2026</span>, oppure mettere alla prova la tua creatività con la <span className="font-bold">borsa di studio &quot;GO VIRAL&quot;</span>: scarica il bando su iuad.it e partecipa entro il <span className="font-bold">21/11/2026</span>. Inoltre, è disponibile il prestito fiduciario <span className="font-bold">&quot;per Merito&quot;</span> con <span className="font-bold">Intesa Sanpaolo</span>, per finanziare il master a condizioni agevolate.
        </p>

        <CTAButton onClick={onBookClick} />
      </div>
    </section>
  );
}
