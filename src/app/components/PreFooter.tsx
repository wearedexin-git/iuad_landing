export function PreFooter() {
  return (
    <section className="bg-[#f6e1dd] px-5 md:px-10 py-8 mt-[100px]">
      <div className="max-w-[1220px] mx-auto text-center">
        <h2 className="font-tiempos text-[#ca352d] text-[28px] md:text-[34px] leading-[1.2]">
          Hai dubbi?
        </h2>

        <p className="mt-2 font-sarabun font-light text-[#201f1f] text-[12px] md:text-[13px] leading-[1.4] max-w-[820px] mx-auto">
          Se hai bisogno di assistenza tecnica per l&apos;invio della candidatura o vuoi maggiori informazioni sul programma didattico,
          contattaci all&apos;indirizzo{" "}
          <a href="mailto:info@iuad.it" className="font-bold underline underline-offset-2">
            info@iuad.it
          </a>{" "}
          se vuoi candidarti a Napoli, se invece sei interessato a Milano contatta{" "}
          <a href="mailto:milano@iuad.it" className="font-bold underline underline-offset-2">
            milano@iuad.it
          </a>
          .
        </p>
      </div>
    </section>
  );
}

