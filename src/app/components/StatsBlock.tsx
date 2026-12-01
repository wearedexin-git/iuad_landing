const STATS = [
  { value: "50+", label: "Laboratori attivi ogni anno" },
  { value: "80%", label: "Placement dopo pochi mesi" },
  { value: "15K+", label: "Alumni di successo" },
  { value: "Lifetime", label: "Supporto placement" },
] as const;

function StatItem({
  value,
  label,
  index,
  isLast,
}: {
  value: string;
  label: string;
  index: number;
  isLast: boolean;
}) {
  return (
    <div
      className={[
        "flex w-full flex-col items-center justify-center text-center gap-0 px-6 py-4 lg:py-0",
        index > 0 ? "lg:border-l-[3px] lg:border-landing-primary" : "",
        !isLast
          ? "max-lg:after:mt-8 max-lg:after:block max-lg:after:h-[3px] max-lg:after:w-20 max-lg:after:bg-landing-primary max-lg:after:content-['']"
          : "",
      ].join(" ")}
    >
      <p className="font-tiempos font-bold text-[40px] md:text-[48px] lg:text-[56px] text-landing-primary leading-none">
        {value}
      </p>
      <p className="font-sarabun font-normal text-[16px] md:text-[18px] text-landing-primary leading-[1.35] max-w-[220px]">
        {label}
      </p>
    </div>
  );
}

export function StatsBlock() {
  return (
    <section className="relative bg-landing-secondary py-14 md:py-14 px-5 md:px-10 overflow-hidden">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4">
          {STATS.map((stat, index) => (
            <StatItem
              key={stat.value}
              index={index}
              isLast={index === STATS.length - 1}
              value={stat.value}
              label={stat.label}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
