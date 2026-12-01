import { CTAButton } from "./CTAButton";
export function TextBlock({ onBookClick }: { onBookClick: () => void }) {
  return (
    <section className="relative bg-white py-20 md:py-32 px-5 md:px-10 lg:px-[calc(8.33%+35px)] overflow-hidden">
      <div className="max-w-[1130px] mx-auto">
        <div className="font-sarabun font-normal text-[32px] md:text-[48px] lg:text-[64px] text-black leading-[1.16] mb-10 md:mb-14">
        Unisciti alla community di progettisti che inaugurerà il futuro del gaming e costruisci oggi il tuo domani professionale.
        </div>
        <CTAButton onClick={onBookClick} />
      </div>
    </section>
  );
}
