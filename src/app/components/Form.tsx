import { useEffect, useId, useMemo, useRef, useState } from "react";

type Sede = "Napoli" | "Milano";

const MAX_UPLOAD_MB = 30;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

declare const iuadRichiestaInfo:
  | {
      recaptchaSiteKey?: string;
      recaptchaAction?: string;
    }
  | undefined;

declare const grecaptcha:
  | {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    }
  | undefined;

async function getRecaptchaToken() {
  const hasRecaptchaConfig =
    typeof iuadRichiestaInfo !== "undefined" &&
    Boolean(iuadRichiestaInfo?.recaptchaSiteKey) &&
    typeof grecaptcha !== "undefined";

  if (!hasRecaptchaConfig) return "";

  const siteKey = iuadRichiestaInfo!.recaptchaSiteKey!;
  const action = iuadRichiestaInfo?.recaptchaAction || "candidatura";

  return await new Promise<string>((resolve) => {
    grecaptcha!.ready(() => {
      grecaptcha!
        .execute(siteKey, { action })
        .then((token) => resolve(token || ""))
        .catch(() => resolve(""));
    });
  });
}

function isValidPhoneNumber(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return false;

  // Consenti caratteri comuni in numeri telefonici (spazi, -, (), .) e prefisso +.
  const basicAllowed = /^[0-9+().\s-]+$/;
  if (!basicAllowed.test(trimmed)) return false;

  // Normalizza: tieni solo cifre e + (se presente), converti prefisso 00 -> +
  let normalized = trimmed.replace(/[^\d+]/g, "");
  if (normalized.startsWith("00")) normalized = `+${normalized.slice(2)}`;

  // Il + è consentito solo in prima posizione e una sola volta
  if (normalized.includes("+") && !normalized.startsWith("+")) return false;
  if ((normalized.match(/\+/g) || []).length > 1) return false;

  const digits = normalized.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function getNormalizedUrl(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Se manca lo schema, assumiamo https.
  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(candidate);
  } catch {
    return null;
  }
}

function isAllowedVideoProviderUrl(raw: string) {
  const url = getNormalizedUrl(raw);
  if (!url) return false;

  if (url.protocol !== "https:" && url.protocol !== "http:") return false;

  const host = url.hostname.toLowerCase();
  const isHost = (h: string) => host === h || host.endsWith(`.${h}`);

  // Google Drive (link di condivisione file/cartelle)
  const isDrive = isHost("drive.google.com") || isHost("docs.google.com");

  // YouTube
  const isYouTube = isHost("youtube.com") || isHost("youtu.be") || isHost("m.youtube.com");

  // Vimeo
  const isVimeo = isHost("vimeo.com") || isHost("player.vimeo.com");

  // WeTransfer
  const isWeTransfer = isHost("wetransfer.com") || isHost("we.tl");

  // SwissTransfer
  const isSwissTransfer = isHost("swisstransfer.com");

  return isDrive || isYouTube || isVimeo || isWeTransfer || isSwissTransfer;
}

function ChevronDownIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 9l6 6 6-6"
        stroke="#ca352d"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FileField({
  label,
  required,
  accept,
  onFileSelected,
  fileName,
}: {
  label: string;
  required?: boolean;
  accept?: string;
  fileName?: string;
  onFileSelected: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const hasFile = Boolean(fileName?.trim());

  const wrapperClass = hasFile
    ? "border-[#ca352d] bg-[#E7B3A8]/20"
    : "border-[#dedede] hover:border-[#ca352d]";

  const buttonClass = hasFile
    ? "bg-[#ca352d] border-[#ca352d] text-white"
    : "bg-white border-[#2b2b2b] text-[#201f1f]";

  return (
    <div
      className={`rounded-[14px] px-4 md:px-6 py-4 flex items-center justify-between gap-4 border-2 border-dashed transition-colors ${wrapperClass}`}
    >
      <label htmlFor={inputId} className="font-sarabun text-[#201f1f] text-[14px] md:text-[16px] leading-[1.4]">
        {label}
        {required ? "*" : ""}
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        required={required}
        onChange={(e) => onFileSelected(e.currentTarget.files?.[0] ?? null)}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`inline-grid w-max shrink-0 max-w-[166px] overflow-hidden rounded-full px-4 py-2 md:px-5 md:py-2.5 border-2 font-sarabun text-[13px] md:text-[14px] transition-opacity hover:opacity-90 cursor-pointer text-left lg:max-w-[185px] ${buttonClass}`}
      >
        {/* Larghezza fissata dal testo placeholder (invisibile); il testo visibile tronca con ellipsis */}
        <span
          className="col-start-1 row-start-1 invisible whitespace-nowrap pointer-events-none select-none"
          aria-hidden="true"
        >
          Nessun file selezionato
        </span>
        <span className="col-start-1 row-start-1 min-w-0 truncate">
          {fileName?.trim() ? fileName : "Nessun file selezionato"}
        </span>
      </button>
    </div>
  );
}

export function Form() {
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [sede, setSede] = useState<Sede | "">("");

  const [cv, setCv] = useState<File | null>(null);
  const [autocert, setAutocert] = useState<File | null>(null);
  const [liberatoria, setLiberatoria] = useState<File | null>(null);
  const [portfolioZip, setPortfolioZip] = useState<File | null>(null);
  const [ideaDocument, setIdeaDocument] = useState<File | null>(null);

  const [videoLink, setVideoLink] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState("");

  const submitDisabled = useMemo(() => !privacy, [privacy]);
  const genericSubmitError =
    `Ops, qualcosa è andato storto. Controlla che i campi siano compilati correttamente, e che i file caricati non superino i ${MAX_UPLOAD_MB}MB di dimensione`;
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    telefono?: string;
    videoLink?: string;
    cv?: string;
    autocert?: string;
    liberatoria?: string;
    portfolioZip?: string;
    ideaDocument?: string;
    filesTotal?: string;
  }>({});

  useEffect(() => {
    if (status !== "success") return;
    const base = import.meta.env.BASE_URL;
    const sedeParam = sede ? `?sede=${encodeURIComponent(sede)}` : "";
    window.location.assign(`${base}grazie-per-aver-compilato-il-form.php${sedeParam}`);
  }, [status, sede]);

  const validateTelefono = (value: string) => (isValidPhoneNumber(value) ? "" : "Inserisci un numero di telefono valido.");
  const validateVideoLink = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "";
    return isAllowedVideoProviderUrl(trimmed)
      ? ""
      : "Inserisci un link valido (Drive, SwissTransfer, Vimeo, WeTransfer o YouTube).";
  };

  const onTelefonoBlur = () => {
    const msg = validateTelefono(telefono);
    setFieldErrors((prev) => ({ ...prev, telefono: msg || undefined }));
  };

  const onVideoLinkBlur = () => {
    if (!videoLink.trim()) {
      setFieldErrors((prev) => ({ ...prev, videoLink: undefined }));
      return;
    }
    const msg = validateVideoLink(videoLink);
    setFieldErrors((prev) => ({ ...prev, videoLink: msg || undefined }));
  };

  const fileTooBigMsg = (f: File) => `Il file "${f.name}" supera il limite di ${MAX_UPLOAD_MB}MB.`;

  const renameFileForUpload = (f: File, prefix: string) => {
    const fullName = f.name ?? "";
    const lastDot = fullName.lastIndexOf(".");
    const base = lastDot > 0 ? fullName.slice(0, lastDot) : fullName;
    const ext = lastDot > 0 ? fullName.slice(lastDot) : "";

    // Manteniamo il contenuto del file, ma normalizziamo solo il nome.
    const safeBase = base
      .trim()
      .replace(/\s+/g, "_")
      .replace(/["']/g, "")
      .replace(/[\\\/]/g, "_");

    const newName = `${prefix}${safeBase}${ext}`;
    return new File([f], newName, {
      type: f.type,
      lastModified: f.lastModified,
    });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;

    setServerError("");
    setFieldErrors({});

    const nextErrors: typeof fieldErrors = {};

    const telMsg = validateTelefono(telefono);
    if (telMsg) nextErrors.telefono = telMsg;

    const hasVideoLink = Boolean(videoLink.trim());
    const hasIdeaDocument = Boolean(ideaDocument);

    if (hasVideoLink || hasIdeaDocument) {
      if (hasVideoLink) {
        const linkMsg = validateVideoLink(videoLink);
        if (linkMsg) nextErrors.videoLink = linkMsg;
      } else {
        nextErrors.videoLink =
          "Per la richiesta Bando inserisci anche il link del video test.";
      }
      if (!hasIdeaDocument) {
        nextErrors.ideaDocument =
          "Per la richiesta Bando allega anche il documento con la tua idea.";
      }
    }

    const files = { cv, autocert, liberatoria, portfolioZip, ideaDocument };
    const fileEntries = Object.entries(files) as Array<[keyof typeof files, File | null]>;
    for (const [key, f] of fileEntries) {
      if (!f) continue;
      if (f.size > MAX_UPLOAD_BYTES) nextErrors[key] = fileTooBigMsg(f);
    }

    const allFiles = Object.values(files).filter(Boolean) as File[];
    const totalBytes = allFiles.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > MAX_UPLOAD_BYTES) {
      nextErrors.filesTotal = `La dimensione totale degli allegati supera ${MAX_UPLOAD_MB}MB. Riduci le dimensioni dei file e riprova.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setServerError(genericSubmitError);
      setFieldErrors(nextErrors);
      setStatus("idle");
      return;
    }

    setStatus("loading");

    try {
      const base = import.meta.env.BASE_URL;
      const form = new FormData();
      form.append("nome", nome);
      form.append("cognome", cognome);
      form.append("email", email);
      form.append("telefono", telefono);
      form.append("sede", sede);
      form.append("video_link", videoLink);
      form.append("privacy", String(privacy));

      // reCAPTCHA v3 token (best-effort lato client; la validazione reale è server-side)
      const token = await getRecaptchaToken();
      setRecaptchaToken(token);
      form.append("g-recaptcha-response", token);

      if (cv) form.append("cv", renameFileForUpload(cv, "CV_"));
      if (autocert)
        form.append("autocertificazione", renameFileForUpload(autocert, "autocertificazione_laurea_"));
      if (liberatoria)
        form.append("liberatoria", renameFileForUpload(liberatoria, "liberatoria_"));
      if (portfolioZip)
        form.append(
          "portfolio_zip",
          renameFileForUpload(portfolioZip, "portfolio_attestati_"),
        );
      if (ideaDocument)
        form.append("documento_idea", renameFileForUpload(ideaDocument, "documento_idea_"));

      const res = await fetch(`${base}candidatura.php`, {
        method: "POST",
        body: form,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setStatus("idle");
        setServerError(genericSubmitError);
        return;
      }

      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setServerError(genericSubmitError);
    }
  };

  const inputBase =
    "w-full bg-white border border-[#2b2b2b] rounded-full px-5 py-3 md:py-3.5 font-sarabun text-[14px] md:text-[15px] text-[#201f1f] placeholder:text-[#7a7a7a] outline-none";

  const labelBase = "font-sarabun text-[#201f1f] text-[13px] md:text-[14px]";

  if (status === "success") {
    return null;
  }

  return (
    <form onSubmit={onSubmit} className="pt-10 space-y-10">
      <input type="hidden" name="g-recaptcha-response" id="g-recaptcha-response" value={recaptchaToken} readOnly />
      {/* DATI ANAGRAFICI */}
      <section className="space-y-4">
        <h3 className="font-tiempos text-[#ca352d] text-[26px] md:text-[32px] leading-none">
          Dati Anagrafici
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div className="space-y-2">
            <label className={labelBase}>
              Nome*
              <input
                className={inputBase}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome"
                required
              />
            </label>
          </div>

          <div className="space-y-2">
            <label className={labelBase}>
              Cognome*
              <input
                className={inputBase}
                value={cognome}
                onChange={(e) => setCognome(e.target.value)}
                placeholder="Cognome"
                required
              />
            </label>
          </div>

          <div className="space-y-2">
            <label className={labelBase}>
              Email*
              <input
                className={inputBase}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                type="email"
                required
              />
            </label>
          </div>

          <div className="space-y-2">
            <label className={labelBase}>
              Telefono*
              <input
                className={inputBase}
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, telefono: undefined }));
                }}
                onBlur={onTelefonoBlur}
                placeholder="Telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
              />
            </label>
            {fieldErrors.telefono && (
              <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.telefono}</p>
            )}
          </div>

          <div className="space-y-2 md:col-span-1">
            <label className={labelBase}>
              Seleziona la sede*
              <div className="relative">
                <select
                  className={`${inputBase} appearance-none pr-10`}
                  value={sede}
                  onChange={(e) => setSede(e.target.value as Sede | "")}
                  required
                >
                  <option value="">Seleziona</option>
                  <option value="Napoli">Napoli</option>
                  <option value="Milano">Milano</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ChevronDownIcon />
                </div>
              </div>
            </label>
          </div>
        </div>
      </section>

      {/* DOCUMENTAZIONE */}
      <section className="space-y-4">
        <h3 className="font-tiempos text-[#ca352d] text-[26px] md:text-[32px] leading-none">
          Documentazione
        </h3>

        <p className="font-sarabun text-[#201f1f] text-[13px] md:text-[14px] leading-[1.4]">
          Dimensione massima allegati: <b>{MAX_UPLOAD_MB}MB</b> (totale e per singolo file).
        </p>

        {fieldErrors.filesTotal && (
          <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.filesTotal}</p>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <FileField
              label="Carica CV"
              required
              fileName={cv?.name}
              onFileSelected={(f) => {
                setServerError("");
                if (f && f.size > MAX_UPLOAD_BYTES) {
                  setFieldErrors((prev) => ({ ...prev, cv: fileTooBigMsg(f) }));
                  return;
                }
                setFieldErrors((prev) => ({ ...prev, cv: undefined }));
                setCv(f);
              }}
            />
            {fieldErrors.cv && (
              <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.cv}</p>
            )}
          </div>

          <div className="space-y-2">
            <FileField
              label="Carica Autocertificazione titolo di laurea"
              required
              fileName={autocert?.name}
              onFileSelected={(f) => {
                setServerError("");
                if (f && f.size > MAX_UPLOAD_BYTES) {
                  setFieldErrors((prev) => ({ ...prev, autocert: fileTooBigMsg(f) }));
                  return;
                }
                setFieldErrors((prev) => ({ ...prev, autocert: undefined }));
                setAutocert(f);
              }}
            />
            {fieldErrors.autocert && (
              <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.autocert}</p>
            )}
          </div>

          <div className="space-y-2">
            <FileField
              label="Carica liberatoria Firmata"
              required
              fileName={liberatoria?.name}
              onFileSelected={(f) => {
                setServerError("");
                if (f && f.size > MAX_UPLOAD_BYTES) {
                  setFieldErrors((prev) => ({ ...prev, liberatoria: fileTooBigMsg(f) }));
                  return;
                }
                setFieldErrors((prev) => ({ ...prev, liberatoria: undefined }));
                setLiberatoria(f);
              }}
            />
            {fieldErrors.liberatoria && (
              <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.liberatoria}</p>
            )}
          </div>

          <div className="space-y-2">
            <FileField
              label="Carica portfolio / Attestati in un file zip"
              fileName={portfolioZip?.name}
              accept=".zip"
              onFileSelected={(f) => {
                setServerError("");
                if (f && f.size > MAX_UPLOAD_BYTES) {
                  setFieldErrors((prev) => ({ ...prev, portfolioZip: fileTooBigMsg(f) }));
                  return;
                }
                setFieldErrors((prev) => ({ ...prev, portfolioZip: undefined }));
                setPortfolioZip(f);
              }}
            />
            {fieldErrors.portfolioZip && (
              <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.portfolioZip}</p>
            )}
          </div>
        </div>
      </section>

      {/* PROVA */}
      <section className="space-y-4">
        <h3 className="font-tiempos text-[#ca352d] text-[26px] md:text-[32px] leading-none">
        Mettiti alla prova per la borsa di studio
        </h3>

        <div className="space-y-2">
          <div className="font-sarabun text-[#201f1f] text-[18px] md:text-[32px] leading-[1.3]">
            Video Test (Drive, SwissTransfer, Vimeo, WeTransfer, YouTube) per scaricare o visionare il tuo video creativo.
          </div>

          <label className={labelBase}>
            Link
            <input
              className={inputBase}
              value={videoLink}
              onChange={(e) => {
                setVideoLink(e.target.value);
                setFieldErrors((prev) => ({ ...prev, videoLink: undefined }));
              }}
              onBlur={onVideoLinkBlur}
              placeholder="Inserisci qui il link"
              type="url"
            />
          </label>
          {fieldErrors.videoLink && (
            <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.videoLink}</p>
          )}
        </div>

        <div className="space-y-2">
          <FileField
            label="Carica il documento con la tua idea"
            fileName={ideaDocument?.name}
            onFileSelected={(f) => {
              setServerError("");
              if (f && f.size > MAX_UPLOAD_BYTES) {
                setFieldErrors((prev) => ({ ...prev, ideaDocument: fileTooBigMsg(f) }));
                return;
              }
              setFieldErrors((prev) => ({ ...prev, ideaDocument: undefined }));
              setIdeaDocument(f);
            }}
          />
          {fieldErrors.ideaDocument && (
            <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{fieldErrors.ideaDocument}</p>
          )}
        </div>
      </section>

      {/* Privacy + Submit */}
      <div className="space-y-6">
        <label className="flex items-start gap-3 font-sarabun text-[#201f1f] text-[11px] md:text-[12px] leading-[1.5] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={privacy}
            onChange={(e) => setPrivacy(e.target.checked)}
            className="sr-only"
            required
          />

          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-[6px] border border-[#201f1f] shrink-0 ${
              privacy ? "bg-[#201f1f]" : "bg-white"
            }`}
          >
            {privacy && (
              <svg width="14" height="10" viewBox="0 0 22 16" fill="none" aria-hidden="true">
                <path
                  d="M2 8.5L8 14L20 2"
                  stroke="white"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>

          <span className="text-[15px]">
            Dichiaro di aver letto l&apos;informativa ex. Art. 13 del GDPR 679/16 e acconsento al trattamento dei miei dati per ricevere informazioni sulle iniziative via E-Mail e contatto telefonico.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitDisabled}
          className={`bg-[#ca352d] text-white rounded-full px-6 py-3.5 font-tiempos text-[18px] md:text-[20px] transition-opacity ${
            submitDisabled
              ? "opacity-50 cursor-not-allowed"
              : "hover:opacity-90 active:scale-[0.98] cursor-pointer"
          }`}
        >
          {status === "loading" ? "Invio in corso…" : "Invia la mia candidatura"}
        </button>

        {serverError && <p className="font-sarabun text-[#ca352d] text-[14px] leading-[1.4]">{serverError}</p>}
      </div>
    </form>
  );
}

