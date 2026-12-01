import { Form } from "./Form";

export function CandidaturaForm() {
  const liberatoriaFileName = "Liberatoria e Privacy Accademia IUAD.pdf";
  const pdfHrefLiberatoria = `${import.meta.env.BASE_URL}assets/files/${encodeURIComponent(
    liberatoriaFileName,
  )}`;
  const autocertificazioneFileName = "Modulo di Autocertificazione e Candidatura Master.docx";
  const docHrefAutocertificazione = `${import.meta.env.BASE_URL}assets/files/${encodeURIComponent(
    autocertificazioneFileName,
  )}`;

  return (
    <section id="invia-candidatura" className="bg-white px-5 md:px-10 py-8 scroll-mt-[110px] md:scroll-mt-[130px]">
      <div className="max-w-[1220px] mx-auto">
        <div className="space-y-6">
          <h2 className="font-tiempos text-[#ca352d] text-[32px] md:text-[48px] leading-[1]">
            Come inviare la tua Candidatura
          </h2>

          <div className="font-sarabun font-light text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3] space-y-4">
            <p>
              Compila il modulo sottostante per avviare il processo di selezione.
              Assicurati di essere in possesso di tutti i documenti richiesti:
            </p>

            <ul className="list-disc pl-6 space-y-2">
              <li>
                <b>
                  <a
                    href={pdfHrefLiberatoria}
                    className="underline underline-offset-2"
                    target="_blank"
                    rel="noreferrer"
                    download
                  >
                    Liberatoria
                  </a>
                </b>{" "}
                (scarica il documento, compila e firma)
              </li>
              <li>
                <b>
                  <a
                    href={docHrefAutocertificazione}
                    className="underline underline-offset-2"
                    target="_blank"
                    rel="noreferrer"
                    download
                  >
                    Modulo
                  </a>
                </b>{" "}
                di Autocertificazione titolo di laurea (scarica il documento,
                compila e firma)
              </li>
              <li>CV aggiornato</li>
              <li>Portfolio o altri attestati di merito (non obbligatorio)</li>
            </ul>
          </div>

          <Form />
        </div>
      </div>
    </section>
  );
}

