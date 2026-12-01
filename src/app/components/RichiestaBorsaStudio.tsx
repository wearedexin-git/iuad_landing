export function RichiestaBorsaStudio() {
  const briefFileName =
    "Brief per prova di ammissione al Master Accademico di I Livello in Content Creation.pdf";
  const briefHref = `${import.meta.env.BASE_URL}assets/files/${encodeURIComponent(
    briefFileName,
  )}`;

  const bandoFileName = "Bando-Go-Viral.pdf";
  const bandoHref = `${import.meta.env.BASE_URL}assets/files/${encodeURIComponent(
    bandoFileName,
  )}`;

  return (
    <section
      id="richiesta-borsa-di-studio"
      className="bg-white px-5 md:px-10 py-8 scroll-mt-[110px] md:scroll-mt-[130px]"
    >
      <div className="max-w-[1220px] mx-auto">
        <div className="space-y-6">
          <h2 className="font-tiempos text-[#ca352d] text-[32px] md:text-[48px] leading-[1]">
            Richiesta Borsa di Studio
          </h2>

          <div className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3] space-y-4">
            <p>
              L’Accademia IUAD mette a concorso 10 borse di studio parziali per la sede di Napoli.
            </p>
            <p>
              La richiesta di borsa di studio è consentita <b>esclusivamente in maniera contestuale
              all&apos;invio della candidatura</b> per l&apos;ammissione al Master. <b> Non saranno in alcun
              modo prese in considerazione richieste di borsa di studio pervenute separatamente,
              prima o successivamente all&apos;invio della domanda di ammissione al corso.</b>
            </p>
            <p>
              Leggi il{" "} <a href={bandoHref} className="underline underline-offset-2" target="_blank" rel="noreferrer"><b>bando</b></a> completo per maggiori dettagli.
            </p>
            <p>
              Per richiedere la borsa di studio dovrai realizzare un video test creativo seguendo
              l’indicazione del seguente{" "}
              <a
                href={briefHref}
                className="underline underline-offset-2"
                download={briefFileName}
              >
                <b>brief</b>
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
