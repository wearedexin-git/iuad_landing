type AnchorLink = {
  label: string;
  targetId: string;
};

const LINKS: AnchorLink[] = [
  { label: "Percorso di selezione", targetId: "percorso-di-selezione" },
  //{ label: "Scadenze", targetId: "scadenze" },
  { label: "Borsa di studio", targetId: "richiesta-borsa-di-studio" },
  { label: "Invia candidatura", targetId: "invia-candidatura" },
];

type AnchorLinksProps = {
  variant?: "header" | "mobile";
};

export function AnchorLinks({ variant = "header" }: AnchorLinksProps) {
  const scrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const isMobile = variant === "mobile";

  return (
    <nav
      aria-label="Sezioni"
      className={
        isMobile
          ? "fixed bottom-0 left-0 right-0 z-50 w-screen bg-white/70 p-3 rounded-none overflow-x-auto scrollbar-hide"
          : "flex items-center gap-[15px] p-3 rounded-full bg-white/70"
      }
    >
      <div className={isMobile ? "flex items-center gap-[15px] w-max" : "flex items-center gap-[15px]"}>
        {LINKS.map((l) => (
          <button
            key={l.targetId}
            type="button"
            onClick={() => scrollTo(l.targetId)}
            className="bg-[#ca352d] cursor-pointer flex items-center justify-center px-4 py-2.5 md:px-5 md:py-3 rounded-full transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            <span className="font-tiempos text-[18px] md:text-[20px] text-white whitespace-nowrap leading-none">
              {l.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

