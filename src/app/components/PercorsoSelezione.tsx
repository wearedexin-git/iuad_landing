export function PercorsoSelezione() {
  const briefFileName =
    "Brief per prova di ammissione al Master Accademico di I Livello in Content Creation.pdf";
  const briefHref = `${import.meta.env.BASE_URL}assets/files/${encodeURIComponent(
    briefFileName,
  )}`;

  return (
    <section id="percorso-di-selezione" className="bg-white px-5 md:px-10 py-8 scroll-mt-[110px] md:scroll-mt-[130px]">
      <div className="max-w-[1220px] mx-auto">
        <div className="space-y-6">
          <header className="space-y-3">
            <h2 className="font-tiempos text-[#ca352d] text-[32px] md:text-[48px] leading-[1]">
              Il percorso di selezione
            </h2>
            <p className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3]">
              La tua strada verso l’Academy inizia qui. Ecco come avviene la selezione:
            </p>
          </header>

          <div className="space-y-8 pt-2">
            <div>
              <h3 className="font-tiempos text-[#ca352d] text-[22px] md:text-[32px] leading-[1.2] mb-0">
                Fase 1 – Valutazione Documentale
              </h3>
              <p className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3] mb-[5px]">
                Analizzeremo il tuo percorso. Carica il tuo CV, titolo di studio, il tuo Portfolio creativo o eventuali attestati che testimonino la tua esperienza o passione nel settore.
              </p>
            </div>
            {/*
            <div>
              <h3 className="font-tiempos text-[#ca352d] text-[22px] md:text-[32px] leading-[1.2] mb-0">
                Fase 2 – Prova Pratica
              </h3>
              <p className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3] mb-[5px]">
                Mettiti alla prova! Dovrai realizzare un video test creativo seguendo l’indicazione del seguente{" "}
                <a
                  href={briefHref}
                  className="underline underline-offset-2"
                  target="_blank"
                  rel="noreferrer"
                  download
                >
                  <b>brief</b>
                </a>.
              </p>
            </div>
            */}
            <div>
              <h3 className="font-tiempos text-[#ca352d] text-[22px] md:text-[32px] leading-[1.2] mb-0">
                Fase 2 – Colloquio Individuale
              </h3>
              <p className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3] mb-[5px]">
                Un incontro conoscitivo per approfondire la tua motivazione, le tue attitudini e i tuoi obiettivi professionali.
              </p>
            </div>

            <div>
              <h3 className="font-tiempos text-[#ca352d] text-[22px] md:text-[32px] leading-[1.2] mb-0">
                Fase 3 – Ammissione Finale
              </h3>
              <p className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3] mb-[5px]">
                In seguito al colloquio, riceverai una comunicazione ufficiale di idoneità e ammissione al Master. Nella stessa comunicazione troverai un codice personale che ti permetterà di accedere al contratto di iscrizione. La procedura di iscrizione è esclusivamente online.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

