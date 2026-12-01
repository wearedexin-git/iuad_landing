import { useEffect, useRef, useState } from "react";
import imgDocentePlaceholder from "../../assets/course_image.jpg";
import jackalLogo from "../../assets/the_jackal_logo.png";
import imgAndreaLeone from "../../assets/FOTO-LEONE.jpg";
import imgAlfredoFelaco from "../../assets/Alfredo_Felaco.jpg";
import imgAndreaRicciotti from "../../assets/Ricciotti.jpg";
import imgFabioBalsamo from "../../assets/Balsamo.jpg";
import imgLiviaIacolare from "../../assets/iacolare.jpg";
import imgGiuseppeCasciano from "../../assets/Ceppe.jpg";
import imgAnnaManzo from "../../assets/MANZO.jpg";
import imgAlessandroGrespan from "../../assets/grespan.jpeg";
import openDayConfig from "../config/openday-config.json";
import { CTAButton } from "./CTAButton";
import { LazyImage } from "./LazyImage";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const IS_ORIENTAMENTO_GLOBAL = openDayConfig.is_orientamento === true;

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

const LG_BREAKPOINT = 1024;
/** Gap uniforme tra le card (stack e righe griglia) */
const CARD_GAP_CLASS = "gap-5";

function measureCardsContentHeight(cardsEl: HTMLElement): number {
  const inner = cardsEl.firstElementChild as HTMLElement | null;
  return Math.max(cardsEl.scrollHeight, inner?.scrollHeight ?? 0);
}

type DocenteCard = {
  id: string;
  name: string;
  role: string;
  imageUrl?: string;
};

const DOCENTI: DocenteCard[] = [
  { id: "d4", name: "Fabio Balsamo", role: "Storytelling, Sceneggiatura E Tecniche Della Commedia", imageUrl: imgFabioBalsamo },
  //{ id: "d1", name: "Andrea Leone", role: "Produzione Multimediale Avanzata", imageUrl: imgAndreaLeone },
  { id: "d6", name: "Giuseppe Casciano (Ceppeland)", role: "Social Media Strategy & Format Design", imageUrl: imgGiuseppeCasciano },
  //{ id: "d2", name: "Alfredo Felaco", role: "Teoria E Linguaggi Dei Media Digitali", imageUrl: imgAlfredoFelaco },
  //{ id: "d3", name: "Andrea Ricciotti", role: "Laboratorio Di Montaggio E Post-Produzione", imageUrl: imgAndreaRicciotti },
  { id: "d5", name: "Livia Iacolare", role: "Trend Analysis, Cultura Pop E Viralità", imageUrl: imgLiviaIacolare },
  //{ id: "d7", name: "Anna Manzo", role: "Branded Content, Advertising E Gestione Del Cliente", imageUrl: imgAnnaManzo },
  //{ id: "d8", name: "Alessandro Grespan", role: "Tecniche Di Ripresa Con Smartphone E Attrezzatura Leggera", imageUrl: imgAlessandroGrespan },
];

function DocenteCardItem({ docente, mosaicClass }: { docente: DocenteCard; mosaicClass: string }) {
  const imageSrc = docente.imageUrl ?? imgDocentePlaceholder;

  return (
    <div
      className={`rounded-[38px] border border-[#201f1f] p-4 md:p-5 overflow-hidden shadow-[0_18px_60px_rgba(0,0,0,0.15)] bg-white flex flex-col ${mosaicClass}`}
    >
      <div className="relative w-full h-full aspect-[3/4] max-h-[325px] overflow-hidden rounded-t-[23px] rounded-b-none">
        <LazyImage
          alt={docente.name}
          src={imageSrc}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
      <div className="flex flex-col gap-1 pt-4 md:pt-5">
        <p className="font-sarabun text-[11px] md:text-[12px] uppercase tracking-wide text-[#201f1f]/80 leading-tight">
          Content Creation, Storytelling e Produzione Digitale
        </p>
        <p className="font-tiempos font-bold text-[22px] md:text-[28px] text-[#201f1f] leading-[1.05]">
          {docente.name}
        </p>
        <p className="font-sarabun font-light text-[13px] md:text-[15px] text-[#201f1f] leading-[1.3]">
          {docente.role}
        </p>
      </div>
    </div>
  );
}

function DocentiCardsGrid({ className = "" }: { className?: string }) {
  const rows = Array.from({ length: Math.ceil(DOCENTI.length / 3) }, (_, rowIdx) =>
    DOCENTI.slice(rowIdx * 3, rowIdx * 3 + 3),
  );

  return (
    <div className={`flex flex-col ${CARD_GAP_CLASS} ${className}`}>
      {rows.map((row, rowIdx) => {
        const isLoneOnRow = row.length === 1;

        return (
          <div
            key={rowIdx}
            className="grid grid-cols-3 gap-3 md:gap-4 items-end w-full overflow-visible"
          >
            {row.map((docente, colIdx) => {
              // Card sola in riga: centrata (col 2) + alzata come le card centrali
              const mosaicClass = [
                colIdx === 1 || isLoneOnRow ? "-translate-y-[25%]" : "",
                isLoneOnRow ? "col-start-2" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <DocenteCardItem key={docente.id} docente={docente} mosaicClass={mosaicClass} />
              );
            })}
            {!isLoneOnRow &&
              row.length < 3 &&
              Array.from({ length: 3 - row.length }).map((_, i) => (
                <div key={`pad-${i}`} aria-hidden />
              ))}
          </div>
        );
      })}
    </div>
  );
}

function JackalLogoDecoration() {
  return (
    <div
      className="absolute bottom-0 right-0 z-[15] pointer-events-none -translate-x-[5%] translate-y-[8%] max-lg:translate-y-[4%]"
      aria-hidden
    >
      <img
        src={jackalLogo}
        alt=""
        className="block w-[min(130px,34vw)] sm:w-[min(160px,40vw)] lg:min-w-[500px] lg:w-auto lg:max-w-[42vw] h-auto select-none"
      />
    </div>
  );
}

/** Mobile: card singole a tutta larghezza */
function DocentiCardsStack({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col ${CARD_GAP_CLASS} w-full ${className}`}>
      {DOCENTI.map((docente) => (
        <DocenteCardItem key={docente.id} docente={docente} mosaicClass="" />
      ))}
    </div>
  );
}

export function DocentiBlock({ onBookClick }: { onBookClick: () => void }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= LG_BREAKPOINT,
  );

  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  const metricsRef = useRef({ vh: 0, scrollDist: 0, contentH: 0, sectionTopAbs: 0 });

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= LG_BREAKPOINT);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const sectionEl = sectionRef.current;
    const viewportEl = viewportRef.current;
    const cardsEl = cardsRef.current;
    if (!sectionEl || !viewportEl || !cardsEl) return;
    let metricsDirty = true;
    let lastMode: "before" | "pinned" | "after" | null = null;

    const recalcMetrics = () => {
      const vh = window.innerHeight;
      const contentH = measureCardsContentHeight(cardsEl);
      // Fine animazione quando l’ultima card è uscita sopra la viewport (come GSAP docenti/portfolio)
      const scrollDist = contentH + vh;
      const sectionTopAbs = sectionEl.getBoundingClientRect().top + window.scrollY;
      metricsRef.current = { vh, scrollDist, contentH, sectionTopAbs };
      sectionEl.style.height = `${vh + scrollDist}px`;
    };

    const applyCards = (progress: number) => {
      const { vh, contentH } = metricsRef.current;
      const yStart = vh;
      // Ultima riga completamente fuori dal blocco (sopra il bordo superiore)
      const yEnd = -(contentH + vh);
      const y = yStart + (yEnd - yStart) * progress;
      cardsEl.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    const update = () => {
      if (metricsDirty) {
        recalcMetrics();
        metricsDirty = false;
      }
      const scrollY = window.scrollY;
      const { vh, scrollDist, sectionTopAbs } = metricsRef.current;
      const scrolled = scrollY - sectionTopAbs;

      const mode: "before" | "pinned" | "after" =
        scrolled < 0 ? "before" : scrolled < scrollDist ? "pinned" : "after";

      if (mode !== lastMode) {
        viewportEl.style.left = "0";
        viewportEl.style.right = "0";
        viewportEl.style.width = "100%";
        viewportEl.style.height = `${vh}px`;
        viewportEl.style.zIndex = "30";

        if (mode === "pinned") {
          viewportEl.style.position = "fixed";
          viewportEl.style.top = "0";
        } else {
          viewportEl.style.position = "absolute";
          viewportEl.style.top = mode === "before" ? "0" : `${scrollDist}px`;
        }

        lastMode = mode;
      }

      const progress = clamp(scrolled / scrollDist, 0, 1);
      applyCards(progress);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };

    const onResize = () => {
      metricsDirty = true;
      onScroll();
    };

    recalcMetrics();
    metricsDirty = false;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let roRaf = 0;
    const resizeObserver = new ResizeObserver(() => {
      metricsDirty = true;
      cancelAnimationFrame(roRaf);
      roRaf = requestAnimationFrame(() => onScroll());
    });
    resizeObserver.observe(cardsEl);
    const cardsInner = cardsEl.firstElementChild;
    if (cardsInner) resizeObserver.observe(cardsInner);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(roRaf);
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      sectionEl.style.height = "";
      viewportEl.style.cssText = "";
      cardsEl.style.transform = "";
    };
  }, [isDesktop, prefersReducedMotion]);

  const showAnimated = !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#e7b3a8] w-full"
      style={showAnimated ? { height: "100vh" } : undefined}
    >
      {showAnimated ? (
        <div
          ref={viewportRef}
          className="left-0 right-0 w-full overflow-hidden"
          style={{ height: "100vh" }}
        >
          {/* Testo fisso al centro verticale */}
          <div className="absolute inset-0 z-10 flex items-center pointer-events-none">
            <div className="w-full max-w-[1120px] mx-auto max-[1120px]:px-4">
              <div className="max-w-[620px] flex flex-col gap-8 md:gap-10 pointer-events-auto">
                <div className="flex flex-col gap-6">
                  <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
                    Conosci i docenti: <br /> chi incontrerai
                  </h2>
                  <p className="font-sarabun font-light text-[18px] md:text-[20px] lg:text-[22px] text-[#201f1f] leading-[1.5]">
                    {IS_ORIENTAMENTO_GLOBAL ? (
                      <>
                        Durante il <span className="font-bold">Master</span> potrai formarti direttamente con i{" "}
                        <span className="font-bold">protagonisti del settore</span>. Crediamo
                        fortemente che l&apos;apprendimento debba guidarti sul campo: per questo
                        scoprirai tutti i segreti della produzione video, del montaggio e della
                        scrittura comica e autoriale direttamente da chi lavora ogni giorno nel
                        mercato digitale.
                      </>
                    ) : (
                      <>
                        Durante l&apos; <span className="font-bold">OpenDay</span> potrai{" "}
                        <span className="font-bold">conoscere</span>, alcuni dei tuoi{" "}
                        <span className="font-bold">docenti</span>. Noi crediamo fortemente che sia
                        fondamentale <span className="font-bold">imparare</span> direttamente dai{" "}
                        <span className="font-bold">protagonisti del settore</span>: per questo ti
                        faremo scoprire tutti i segreti della produzione video, del montaggio e
                        della scrittura comica e autoriale.
                      </>
                    )}
                  </p>
                </div>
                <CTAButton onClick={onBookClick} className="self-start" />
              </div>
            </div>
          </div>

          <JackalLogoDecoration />

          {/* Card a tutta larghezza, sopra al testo */}
          <div className="absolute inset-0 z-20 overflow-hidden pointer-events-none">
            <div className="h-full w-full max-w-[1120px] mx-auto max-[1120px]:px-4 flex items-start">
              <div ref={cardsRef} className="w-full will-change-transform shrink-0 pointer-events-auto">
                {isDesktop ? <DocentiCardsGrid /> : <DocentiCardsStack />}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative py-16 md:py-24 max-w-[1120px] mx-auto max-[1120px]:px-4 overflow-hidden min-h-[50vh]">
          <JackalLogoDecoration />
          <div className="flex flex-col gap-8 md:gap-10 max-w-[620px]">
            <div className="flex flex-col gap-6">
              <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
                I Docenti
              </h2>
              <p className="font-sarabun font-light text-[18px] md:text-[20px] lg:text-[22px] text-[#201f1f] leading-[1.5]">
                {IS_ORIENTAMENTO_GLOBAL ? (
                  <>
                    Durante il Master potrai formarti direttamente con i{" "}
                    <span className="font-bold">protagonisti del settore</span>. Crediamo fortemente
                    che l&apos;apprendimento debba guidarti sul campo: per questo scoprirai tutti i
                    segreti della produzione video, del montaggio e della scrittura comica e
                    autoriale direttamente da chi lavora ogni giorno nel mercato digitale.
                  </>
                ) : (
                  <>
                    Gli studenti hanno l&apos;opportunità di{" "}
                    <span className="font-bold">apprendere</span> direttamente dai{" "}
                    <span className="font-bold">protagonisti del settore</span>, assimilando i
                    segreti della produzione video, del montaggio e della scrittura comica e
                    autoriale.
                  </>
                )}
              </p>
            </div>
            <CTAButton onClick={onBookClick} className="self-start" />
          </div>
          <div className="mt-10">
            {isDesktop ? <DocentiCardsGrid /> : <DocentiCardsStack />}
          </div>
        </div>
      )}
    </section>
  );
}
