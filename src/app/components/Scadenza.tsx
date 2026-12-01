export function Scadenza() {
  return (
    <section className="bg-landing-primary px-5 md:px-10 py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-10">
        <div className="flex flex-col gap-2 md:gap-3 w-max max-w-full">
          <h2 className="font-tiempos font-bold text-[28px] md:text-[36px] lg:text-[44px] text-white leading-[1.1] whitespace-nowrap">
            Prossima scadenza
          </h2>
          <p className="font-sarabun font-normal text-[16px] md:text-[18px] lg:text-[20px] text-white leading-[1.4] max-w-full">
            Non perdere l&apos;occasione, segna questa data sul calendario.
          </p>
        </div>

        <div className="shrink-0 self-start md:self-center border-4 border-white rounded-[32px] px-8 py-6 md:px-6 md:py-7">
          <span className="font-sarabun font-normal text-[20px] md:text-[24px] lg:text-[28px] text-white whitespace-nowrap leading-none">
            21 Settembre 2026
          </span>
        </div>
      </div>
    </section>
  );
}
