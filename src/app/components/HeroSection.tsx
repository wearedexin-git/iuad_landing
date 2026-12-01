export function HeroSection({ onBookClick: _onBookClick }: { onBookClick: () => void }) {
  const scrollToCandidatura = () => {
    const el = document.getElementById("invia-candidatura");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="form-section"
      className="relative z-10 bg-[#e7b3a8]"
    >
      <div className="px-5 md:px-10 pt-[142px] md:pt-[168px] pb-[150px] relative">
        <div className="max-w-[1220px] mx-auto">
          <h1 className="w-[85%] font-tiempos text-[48px] md:text-[64px] xl:text-[96px] text-[#ca352d] leading-[1.02] text-left">
          Diventa Content Creator con IUAD e la The Jackal Academy
          </h1>

          <div className="mt-2">
            <button
              type="button"
              onClick={scrollToCandidatura}
              className="bg-[#ca352d] cursor-pointer flex items-center justify-center px-4 py-2.5 md:px-5 md:py-3 rounded-full transition-opacity hover:opacity-90 active:scale-[0.98]"
            >
              <span className="font-tiempos text-[18px] md:text-[20px] text-white whitespace-nowrap leading-none">
                Invia la tua candidatura
              </span>
            </button>
          </div>
        </div>

        {/* Desktop (schermi larghi): posizionamento rispetto al container 1220px */}
        <img
          src={`${import.meta.env.BASE_URL}assets/the_jackal_academy.png`}
          alt="The Jackal Academy"
          className="hidden lg:block absolute bottom-0 w-[310px] h-[306px] pointer-events-none select-none"
          style={{ right: "calc((100% - 1220px) / 2 - 180px)" }}
          width={310}
          height={306}
          loading="eager"
          decoding="async"
        />

        {/* Mobile + tablet: absolute in basso a destra (stessa logica fino a lg) */}
        <img
          src={`${import.meta.env.BASE_URL}assets/the_jackal_academy.png`}
          alt="The Jackal Academy"
          className="lg:hidden absolute bottom-0 right-[5px] w-[110px] h-[105px] pointer-events-none select-none"
          width={110}
          height={105}
          loading="eager"
          decoding="async"
        />
      </div>
    </section>
  );
}
