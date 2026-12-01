import imgCourseImage from "../../assets/course_image.png";
import openDayConfig from "../config/openday-config.json";
import { CTAButton } from "./CTAButton";
import { LazyImage } from "./LazyImage";

const IS_ORIENTAMENTO_GLOBAL = openDayConfig.is_orientamento === true;

export function CoppiaCreativaBlock({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-white py-16 md:py-24 overflow-hidden">
      <div className="flex flex-col xl:flex-row items-center gap-12 xl:gap-16 px-5 md:px-10 justify-center xl:px-[calc(8.33%+35px)]">
        {/* Image */}
        <div className="relative w-full max-w-[362px] xl:w-[362px] shrink-0">
          <div className="rotate-[-4.54deg]">
            <div className="relative rounded-[12px] overflow-hidden border-2 border-[#ca352d] aspect-[362/519]">
              <LazyImage
                alt="Studenti al lavoro"
                className="absolute inset-0 w-full h-full object-cover"
                src={imgCourseImage}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-8 md:gap-10 max-w-[670px]">
          <div className="flex flex-col gap-6">
            <h2 className="font-tiempos text-[36px] md:text-[48px] lg:text-[58px] text-[#ca352d] leading-[1.1]">
            Metodo accademico, mentalità The Jackal
            </h2>
            <p className="font-sarabun font-light text-[20px] md:text-[24px] lg:text-[28px] text-[#201f1f] leading-[1.4]">
              {IS_ORIENTAMENTO_GLOBAL ? (
                <>
                  Nato dalla sinergia tra IUAD e The Jackal, il{" "}
                  <span className="font-bold">Master di I Livello</span> in{" "}
                  <span className="font-bold">
                    Content Creation, Storytelling e Produzione Digitale
                  </span>{" "}
                  permette di formarsi con i professionisti che hanno rivoluzionato la
                  comunicazione digitale in Italia. Attraverso un <span className="font-bold">percorso pratico</span> e {" "}
                  <span className="font-bold">laboratoriale</span>, gli studenti diventeranno Digital Content Creator completi,
                  capaci di padroneggiare la scrittura autoriale e gestire l&apos;intera
                  filiera: dall&apos;ideazione di script e branded content, alle riprese e al
                  montaggio, fino alla distribuzione social.
                </>
              ) : (
                <>
                  Il <span className="font-bold">Master di I Livello</span> in{" "}
                  <span className="font-bold">
                    Content Creation, Storytelling e Produzione Digitale
                  </span>{" "}
                  è stato creato per padroneggiare la catena del valore, la scrittura autoriale,
                  e il branded content. Gli studenti avranno l&apos;opportunità di formarsi a
                  fianco dei professionisti che hanno ridefinito la comicità e la comunicazione
                  digitale in Italia.
                </>
              )}
            </p>
          </div>
          <CTAButton onClick={onBookClick} className="self-start" />
        </div>
      </div>

    </section>
  );
}
