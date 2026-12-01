import { useState, useEffect, useMemo } from "react";
import heroBg from "../../assets/agevolazione_hero_bg.png";
import heroBgMobile from "../../assets/agevolazione_hero_bg-mobile.jpg";
import svgPaths from "../../imports/svg-ffe0txzxzn";
import { 
  sanitizeInput, 
  getValidationError 
} from "../utils/validation";
import { preloadThankYouPage, trackFormEvent } from "../utils/preload";
import openDayConfig from "../config/openday-config.json";
import { IS_ORIENTAMENTO } from "../config/landing-config";

function ArrowDownIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 16 16">
      <path
        d={svgPaths.p1f6a8100}
        stroke="#201F1F"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit="10"
      />
    </svg>
  );
}

function CheckboxIcon({ checked }: { checked: boolean }) {
  return (
    <div className="relative w-6 h-6 rounded shrink-0 border border-white bg-white cursor-pointer transition-colors">
      {checked && (
        <svg
          className="absolute inset-0 m-auto w-3.5 h-3.5 block"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M6 12.5L10 16L18 8"
            stroke="#201F1F"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

const HOW_YOU_KNOWS_OPTIONS = [
  { label: "Come ci hai conosciuto", value: "" },
  { label: "Social Media",          value: "6" },
  { label: "Amici / Passaparola",   value: "1" },
  { label: "Ricerca Google",        value: "3" },
  { label: "Fiere / Orientamento",  value: "4" },
  { label: "Pubblicità",            value: "2" },
  { label: "Scuola / Orientamento", value: "5" },
  { label: "Altro",                 value: "7" },
];

type FormStatus = "idle" | "loading" | "error";

type Session = {
  id: string;
  apiDateTime: string;
};

type Campus = {
  id: string;
  label: string;
  apiValue: string;
  address?: string;
  mode?: "onsite" | "online";
  sessions?: Session[];
};

type Course = {
  id: string;
  nomeCorso: string;
  nomeEduarth: string;
  dipartimento: string;
  sedi: string[];
};

/** Corsi configurati per la select del form */
const COURSES = (openDayConfig.courses as Course[]).filter((course) =>
  Boolean(course.id && course.nomeCorso && course.nomeEduarth && Array.isArray(course.sedi)),
);

/** Tutte le sedi valide in config */
const ALL_CAMPUSES = (openDayConfig.campuses as Campus[]).filter((campus) =>
  Boolean(campus.id && campus.label && campus.apiValue),
);

/** Almeno una sede con sessioni Open Day configurate */
const HAS_OPEN_DAY_SESSIONS = ALL_CAMPUSES.some(
  (campus) => Array.isArray(campus.sessions) && campus.sessions.length > 0,
);

/** Sedi attive nel form: con sessioni in Open Day, tutte in orientamento o senza date */
const CAMPUSES = IS_ORIENTAMENTO
  ? ALL_CAMPUSES
  : HAS_OPEN_DAY_SESSIONS
    ? ALL_CAMPUSES.filter(
        (campus) => Array.isArray(campus.sessions) && campus.sessions.length > 0,
      )
    : ALL_CAMPUSES;

const IS_SINGLE_CAMPUS = CAMPUSES.length === 1;
const SINGLE_CAMPUS = IS_SINGLE_CAMPUS ? CAMPUSES[0] : undefined;
const SINGLE_CAMPUS_SESSIONS = SINGLE_CAMPUS?.sessions ?? [];
/** Data Open Day: sede unica con più sessioni */
const SHOW_DATE_ONLY_FOR_SINGLE_CAMPUS =
  !IS_ORIENTAMENTO &&
  HAS_OPEN_DAY_SESSIONS &&
  IS_SINGLE_CAMPUS &&
  SINGLE_CAMPUS_SESSIONS.length > 1;
/** Data Open Day: sede scelta tra più sedi */
const SHOW_DATE_FOR_SELECTED_CAMPUS =
  !IS_ORIENTAMENTO && HAS_OPEN_DAY_SESSIONS && CAMPUSES.length > 1;

const HERO_CAMPUS_TITLE_CLASS =
  "font-tiempos text-white text-[length:calc(20px-2pt)] md:text-[length:calc(28px-2pt)] leading-[1]";

const FORM_HALF_FIELD_CLASS = "w-full md:w-[calc(50%-0.5rem)] md:max-w-[calc(50%-0.5rem)]";
const FORM_SELECT_CLASS =
  "bg-[#fbfbfb] border border-white rounded-full px-4 py-3 font-sarabun font-light text-[length:calc(14px-2pt)] text-[#444] outline-none focus:ring-2 focus:ring-white/50 transition-all w-full appearance-none pr-10";
const FORM_LABEL_CLASS =
  "font-sarabun font-medium text-white text-[length:calc(18px-2pt)] leading-[1.2]";

function courseIncludesCampus(course: Course, campusId: string) {
  return course.sedi.includes(campusId);
}

function filterCoursesByCampus(campusId: string) {
  if (!campusId) return COURSES;
  return COURSES.filter((course) => courseIncludesCampus(course, campusId));
}

function filterCampusesByCourse(courseEduarth: string) {
  if (!courseEduarth) return CAMPUSES;
  const course = COURSES.find((item) => item.nomeEduarth === courseEduarth);
  if (!course) return CAMPUSES;
  return CAMPUSES.filter((campus) => courseIncludesCampus(course, campus.id));
}

function initialHeroFormState() {
  const single = CAMPUSES.length === 1 ? CAMPUSES[0] : null;
  const sessions = single?.sessions ?? [];
  const singleCourse = COURSES.length === 1 ? COURSES[0] : null;
  return {
    nome: "",
    cognome: "",
    email: "",
    telefono: "",
    comeConosciuto: "",
    courseEduarth: singleCourse ? singleCourse.nomeEduarth : "",
    campusId: single ? single.id : "",
    openDayDate: sessions.length === 1 ? sessions[0].apiDateTime : "",
  };
}

/** Testo corpo hero (intro + via/date sedi): stessa scala tipografica su tutti i breakpoint */
const HERO_BODY_COPY_CLASS =
  "font-sarabun font-light text-[length:calc(20px-2pt)] md:text-[length:calc(24px-2pt)] xl:text-[length:calc(28px-2pt)] text-white leading-[1.3]";

const HERO_DISCLAIMER_CLASS =
  "font-sarabun font-light italic text-[length:calc(14px-2pt)] md:text-[length:calc(16px-2pt)] xl:text-[length:calc(18px-2pt)] text-white leading-[1.4]";

const HERO_AGEVOLAZIONE_DISCLAIMER =
  "*L'agevolazione è riservata agli studenti iscritti al primo anno dei corsi di laurea triennale";

function formatItalianDateTime(value: string) {
  const parsed = new Date(value.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return value;

  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(parsed)
    .replace(/\s+alle\s+(?:ore\s+)?/i, ", ore ");
}

function getCampusDisplayLocation(campus: Campus) {
  if (campus.mode === "online") {
    return "Online, in inglese";
  }

  const normalizedAddress = (campus.address ?? "").trim().toLowerCase();
  if (normalizedAddress === "online") {
    return "Online, in inglese";
  }

  return campus.address;
}

export function HeroSection({ onBookClick: _onBookClick }: { onBookClick: () => void }) {
  const [formData, setFormData] = useState(initialHeroFormState);
  const [privacy, setPrivacy] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [hasInteracted, setHasInteracted] = useState(false);

  const selectedCampus = useMemo(
    () => CAMPUSES.find((campus) => campus.id === formData.campusId),
    [formData.campusId],
  );

  const selectedCourse = useMemo(
    () => COURSES.find((course) => course.nomeEduarth === formData.courseEduarth),
    [formData.courseEduarth],
  );

  const availableCampuses = useMemo(
    () => filterCampusesByCourse(formData.courseEduarth),
    [formData.courseEduarth],
  );

  const availableCourses = useMemo(
    () => filterCoursesByCampus(formData.campusId),
    [formData.campusId],
  );

  const availableSessions = selectedCampus?.sessions ?? [];
  const showCampusSelect = !IS_SINGLE_CAMPUS;
  const showCourseSelect = COURSES.length > 1;

  // Preload pagina di ringraziamento quando l'utente inizia a compilare
  useEffect(() => {
    if (hasInteracted) {
      preloadThankYouPage();
      trackFormEvent('FormStarted');
    }
  }, [hasInteracted]);

  // Pre-seleziona la data se la sede scelta ha una sola sessione
  useEffect(() => {
    if (availableSessions.length === 1) {
      const onlySession = availableSessions[0].apiDateTime;
      if (formData.openDayDate !== onlySession) {
        setFormData((prev) => ({ ...prev, openDayDate: onlySession }));
      }
      return;
    }

    if (formData.openDayDate !== "" && !availableSessions.some((session) => session.apiDateTime === formData.openDayDate)) {
      setFormData((prev) => ({ ...prev, openDayDate: "" }));
    }
  }, [availableSessions, formData.openDayDate]);

  useEffect(() => {
    if (availableCampuses.length !== 1 || formData.campusId === "") return;
    const onlyCampus = availableCampuses[0];
    if (formData.campusId !== onlyCampus.id) {
      setFormData((prev) => ({ ...prev, campusId: onlyCampus.id, openDayDate: "" }));
    }
  }, [availableCampuses, formData.campusId]);

  useEffect(() => {
    if (availableCourses.length !== 1 || formData.courseEduarth === "") return;
    const onlyCourse = availableCourses[0];
    if (formData.courseEduarth !== onlyCourse.nomeEduarth) {
      setFormData((prev) => ({ ...prev, courseEduarth: onlyCourse.nomeEduarth }));
    }
  }, [availableCourses, formData.courseEduarth]);

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };

      if (field === "campusId") {
        next.openDayDate = "";
        if (!value) {
          next.courseEduarth = "";
        } else if (prev.courseEduarth) {
          const course = COURSES.find((item) => item.nomeEduarth === prev.courseEduarth);
          if (course && !courseIncludesCampus(course, value)) {
            next.courseEduarth = "";
          }
        }

        if (value) {
          const coursesForCampus = filterCoursesByCampus(value);
          if (coursesForCampus.length === 1) {
            next.courseEduarth = coursesForCampus[0].nomeEduarth;
          }
        }
      }

      if (field === "courseEduarth") {
        if (!value) {
          next.campusId = "";
          next.openDayDate = "";
        } else {
          const course = COURSES.find((item) => item.nomeEduarth === value);
          if (course) {
            const campusesForCourse = CAMPUSES.filter((campus) =>
              courseIncludesCampus(course, campus.id),
            );

            if (prev.campusId && !courseIncludesCampus(course, prev.campusId)) {
              next.campusId = "";
              next.openDayDate = "";
            }

            if (campusesForCourse.length === 1) {
              next.campusId = campusesForCourse[0].id;
              next.openDayDate = "";
            }
          }
        }
      }

      return next;
    });
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset errori
    setErrorMsg("");
    
    // Validazione privacy
    if (!privacy) {
      setErrorMsg("Devi accettare l'informativa sulla privacy per procedere.");
      return;
    }

    // Validazione campi con messaggi dettagliati
    const nomeError = getValidationError('nome', formData.nome);
    if (nomeError) {
      setErrorMsg(nomeError);
      return;
    }

    const cognomeError = getValidationError('cognome', formData.cognome);
    if (cognomeError) {
      setErrorMsg(cognomeError);
      return;
    }

    const emailError = getValidationError('email', formData.email);
    if (emailError) {
      setErrorMsg(emailError);
      return;
    }

    const telefonoError = getValidationError('telefono', formData.telefono);
    if (telefonoError) {
      setErrorMsg(telefonoError);
      return;
    }

    // Verifica che sia selezionata un'opzione valida per "come ci hai conosciuto"
    if (!formData.comeConosciuto || formData.comeConosciuto === "") {
      setErrorMsg("Seleziona come ci hai conosciuto.");
      return;
    }

    if (!formData.courseEduarth || !selectedCourse) {
      setErrorMsg("Seleziona il corso di interesse.");
      return;
    }

    if (!formData.campusId || !selectedCampus) {
      setErrorMsg("Seleziona la sede di interesse.");
      return;
    }

    if (!IS_ORIENTAMENTO && HAS_OPEN_DAY_SESSIONS && !formData.openDayDate) {
      setErrorMsg("Seleziona la data.");
      return;
    }

    setStatus("loading");
    trackFormEvent("FormSubmitted", {
      campus: selectedCampus.apiValue,
      course: selectedCourse.nomeEduarth,
      ...(IS_ORIENTAMENTO || !HAS_OPEN_DAY_SESSIONS
        ? {}
        : { open_day_date: formData.openDayDate }),
    });

    const base = import.meta.env.BASE_URL;
    try {
      const res = await fetch(`${base}submit.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name:    sanitizeInput(formData.nome),
          last_name:     sanitizeInput(formData.cognome),
          email:         sanitizeInput(formData.email),
          phone_number:  sanitizeInput(formData.telefono),
          how_you_knows: formData.comeConosciuto,
          course_eduarth: selectedCourse.nomeEduarth,
          location:      selectedCampus.apiValue,
          ...(IS_ORIENTAMENTO || !HAS_OPEN_DAY_SESSIONS
            ? {}
            : { open_day_date: formData.openDayDate }),
        }),
      });

      const raw = await res.text();
      let data: { success?: boolean; message?: string; redirect?: string };
      try {
        data = JSON.parse(raw) as typeof data;
      } catch {
        trackFormEvent("FormError", {
          error: "Invalid JSON from submit.php",
          campus: selectedCampus.apiValue,
          open_day_date: formData.openDayDate,
        });
        setStatus("error");
        setErrorMsg(
          import.meta.env.DEV
            ? "Il server PHP non risponde o non restituisce JSON. Avvia in un altro terminale, dalla cartella public: php -S localhost:8888 (stessa porta del proxy in vite.config.ts), poi riprova l’invio."
            : "Risposta non valida dal server. Controlla i log PHP e riprova.",
        );
        return;
      }

      if (data.success) {
        trackFormEvent("FormSuccess", {
          campus: selectedCampus.apiValue,
          open_day_date: formData.openDayDate,
        });
        const redirectPath = (data.redirect ?? "grazie-per-aver-compilato-il-form.html").replace(/^\//, "");
        window.location.href = base + redirectPath;
      } else {
        trackFormEvent("FormError", {
          error: data.message,
          campus: selectedCampus.apiValue,
          open_day_date: formData.openDayDate,
        });
        setStatus("error");
        setErrorMsg(data.message ?? "Si è verificato un errore. Riprova.");
      }
    } catch {
      trackFormEvent("FormError", {
        error: "Network error",
        campus: selectedCampus.apiValue,
        open_day_date: formData.openDayDate,
      });
      setStatus("error");
      setErrorMsg(
        import.meta.env.DEV
          ? "Richiesta non riuscita. Verifica che PHP sia avviato su localhost:8888 (vedi messaggio sopra) e che il proxy in vite.config.ts punti alla porta corretta."
          : "Impossibile contattare il server. Controlla la connessione e riprova.",
      );
    }
  };

  return (
    <section id="form-section" className="relative z-10 min-h-dvh">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center bg-no-repeat md:hidden"
        style={{ backgroundImage: `url(${heroBgMobile})` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-cover bg-center bg-no-repeat md:block"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      <div className="relative min-h-dvh flex items-center justify-center px-4 md:px-8 xl:px-12 py-24 xl:py-16">
        <div className="flex flex-col xl:flex-row gap-6 xl:gap-12 items-center w-full max-w-[1280px]">

        {/* Colonna sinistra: testo */}
        <div className="flex flex-col gap-[52px] items-start w-full xl:w-[588px] xl:flex-shrink-0">
          <div className="flex flex-col gap-6 items-start w-full">
            <h1 className="font-tiempos text-[length:calc(48px-2pt)] md:text-[length:calc(64px-2pt)] xl:text-[length:calc(64px-2pt)] text-white leading-[1.04]">
            Il tuo futuro nel 
            Design inizia qui.
            </h1>

            <div className="flex flex-col gap-4 items-start w-full">
              <p className={HERO_BODY_COPY_CLASS}>
                <span className="font-bold">IUAD assegna 80 borse di studio fino a 4.000€</span>, per i corsi triennali 2026/2027.
                <br />Trasforma il tuo talento in una carriera professionale.
              </p>

              <div className="flex flex-col gap-6">
                {ALL_CAMPUSES.length === 0 ? (
                  <p className={HERO_BODY_COPY_CLASS}>
                    Non risultano sedi configurate in{" "}
                    <span className="font-bold">openday-config.json</span>.
                  </p>
                ) : !HAS_OPEN_DAY_SESSIONS ? (
                  <>
                    <div className="flex flex-col gap-2">
                      <span className={HERO_CAMPUS_TITLE_CLASS}>Le sedi</span>
                      <span className={HERO_BODY_COPY_CLASS}>
                        {ALL_CAMPUSES.map((campus) => campus.label).join(", ")}
                      </span>
                    </div>
                    <p className={HERO_DISCLAIMER_CLASS}>{HERO_AGEVOLAZIONE_DISCLAIMER}</p>
                  </>
                ) : (
                  <>
                    {CAMPUSES.map((campus) => (
                      <div key={campus.id} className="flex flex-col gap-2">
                        <span className={HERO_CAMPUS_TITLE_CLASS}>
                          {campus.label}
                        </span>
                        <span className={HERO_BODY_COPY_CLASS}>
                          {getCampusDisplayLocation(campus)}
                        </span>
                        <div className={HERO_BODY_COPY_CLASS}>
                          {(campus.sessions ?? []).map((session) => (
                            <p key={session.id}>{formatItalianDateTime(session.apiDateTime)}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                    <p className={HERO_DISCLAIMER_CLASS}>{HERO_AGEVOLAZIONE_DISCLAIMER}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Colonna destra: form card */}
        <div className="relative w-full xl:w-[585px]">

        <div className="bg-landing-primary/65 md:bg-landing-primary/20 rounded-[24px] p-6 flex flex-col gap-3 w-full">
          <div className="flex flex-col gap-3">
            <h2 className="font-tiempos text-[length:calc(40px-2pt)] md:text-[length:calc(45px-2pt)] xl:text-[length:calc(45px-2pt)] text-white leading-[1]">
              Richiedi informazioni
            </h2>
            <p className="font-sarabun font-light text-white text-[length:calc(16px-2pt)] md:text-[length:calc(18px-2pt)] leading-[1.4]">
              Compila il modulo per maggiori informazioni su come candidarti alle borse di studio.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">

              {/* Row 1: Nome, Cognome */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col gap-[4px]">
                  <label className="font-sarabun font-medium text-white text-[length:calc(18px-2pt)] leading-[1.2]">                    Nome*
                  </label>
                  <input
                    type="text"
                    placeholder="Nome"
                    value={formData.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    className="bg-[#fbfbfb] border border-white rounded-full px-4 py-3 font-sarabun font-light text-[length:calc(14px-2pt)] text-[#444] outline-none focus:ring-2 focus:ring-white/50 transition-all"
                    required
                  />
                </div>
                <div className="flex-1 flex flex-col gap-[4px]">
                  <label className="font-sarabun font-medium text-white text-[length:calc(18px-2pt)] leading-[1.2]">                    Cognome*
                  </label>
                  <input
                    type="text"
                    placeholder="Cognome"
                    value={formData.cognome}
                    onChange={(e) => handleInputChange('cognome', e.target.value)}
                    className="bg-[#fbfbfb] border border-white rounded-full px-4 py-3 font-sarabun font-light text-[length:calc(14px-2pt)] text-[#444] outline-none focus:ring-2 focus:ring-white/50 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Row 2: Email, Telefono */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 flex flex-col gap-[4px]">
                  <label className="font-sarabun font-medium text-white text-[length:calc(18px-2pt)] leading-[1.2]">                    Email*
                  </label>
                  <input
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="bg-[#fbfbfb] border border-white rounded-full px-4 py-3 font-sarabun font-light text-[length:calc(14px-2pt)] text-[#444] outline-none focus:ring-2 focus:ring-white/50 transition-all"
                    required
                  />
                </div>
                <div className="flex-1 flex flex-col gap-[4px]">
                  <label className="font-sarabun font-medium text-white text-[length:calc(18px-2pt)] leading-[1.2]">                    Telefono*
                  </label>
                  <input
                    type="tel"
                    placeholder="Telefono"
                    value={formData.telefono}
                    onChange={(e) => handleInputChange('telefono', e.target.value)}
                    className="bg-[#fbfbfb] border border-white rounded-full px-4 py-3 font-sarabun font-light text-[length:calc(14px-2pt)] text-[#444] outline-none focus:ring-2 focus:ring-white/50 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:flex-wrap gap-4">
                {showCampusSelect && (
                  <div className={`${FORM_HALF_FIELD_CLASS} flex flex-col gap-[4px]`}>
                    <label className={FORM_LABEL_CLASS}>Sede di interesse *</label>
                    <div className="relative">
                      <select
                        value={formData.campusId}
                        onChange={(e) => handleInputChange("campusId", e.target.value)}
                        className={FORM_SELECT_CLASS}
                        required
                      >
                        <option value="">Seleziona la sede</option>
                        {availableCampuses.map((campus) => (
                          <option key={campus.id} value={campus.id}>
                            {campus.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ArrowDownIcon />
                      </div>
                    </div>
                  </div>
                )}

                {showCourseSelect && (
                  <div className={`${FORM_HALF_FIELD_CLASS} flex flex-col gap-[4px]`}>
                    <label className={FORM_LABEL_CLASS}>Corso di interesse *</label>
                    <div className="relative">
                      <select
                        value={formData.courseEduarth}
                        onChange={(e) => handleInputChange("courseEduarth", e.target.value)}
                        className={FORM_SELECT_CLASS}
                        required
                      >
                        <option value="">Seleziona il corso</option>
                        {availableCourses.map((course) => (
                          <option key={course.id} value={course.nomeEduarth}>
                            {course.nomeCorso}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ArrowDownIcon />
                      </div>
                    </div>
                  </div>
                )}

                <div className={`${FORM_HALF_FIELD_CLASS} flex flex-col gap-[4px]`}>
                  <label className={FORM_LABEL_CLASS}>Come ci hai conosciuto? *</label>
                  <div className="relative">
                    <select
                      value={formData.comeConosciuto}
                      onChange={(e) => handleInputChange("comeConosciuto", e.target.value)}
                      className={FORM_SELECT_CLASS}
                      required
                    >
                      {HOW_YOU_KNOWS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                      <ArrowDownIcon />
                    </div>
                  </div>
                </div>
              </div>

              {SHOW_DATE_FOR_SELECTED_CAMPUS && (
                <div className={`${FORM_HALF_FIELD_CLASS} flex flex-col gap-[4px]`}>
                  <label className={FORM_LABEL_CLASS}>Data *</label>
                  <div className="relative">
                    <select
                      value={formData.openDayDate}
                      onChange={(e) => handleInputChange("openDayDate", e.target.value)}
                      className={FORM_SELECT_CLASS}
                      required
                      disabled={!formData.campusId || availableSessions.length === 0}
                    >
                      <option value="">Seleziona Giorno</option>
                      {availableSessions.map((session) => (
                        <option key={session.id} value={session.apiDateTime}>
                          {formatItalianDateTime(session.apiDateTime)}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                      <ArrowDownIcon />
                    </div>
                  </div>
                </div>
              )}

              {SHOW_DATE_ONLY_FOR_SINGLE_CAMPUS && (
                <div className={`${FORM_HALF_FIELD_CLASS} flex flex-col gap-[4px]`}>
                  <label className={FORM_LABEL_CLASS}>Data *</label>
                  <div className="relative">
                    <select
                      value={formData.openDayDate}
                      onChange={(e) => handleInputChange("openDayDate", e.target.value)}
                      className={FORM_SELECT_CLASS}
                      required
                    >
                      <option value="">Seleziona Giorno</option>
                      {SINGLE_CAMPUS_SESSIONS.map((session) => (
                        <option key={session.id} value={session.apiDateTime}>
                          {formatItalianDateTime(session.apiDateTime)}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                      <ArrowDownIcon />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Privacy checkbox */}
            <div className="flex gap-3 items-start">
              <div onClick={() => setPrivacy(!privacy)} className="mt-0.5 cursor-pointer">
                <CheckboxIcon checked={privacy} />
              </div>
              <p className="font-sarabun font-light text-white text-[length:calc(13px-2pt)] md:text-[length:calc(14px-2pt)] leading-[1.5]">                Dichiaro di aver letto l'informativa ex. Art. 13 del GDPR 679/16 e acconsento al
                trattamento dei miei dati per ricevere informazioni sulle iniziative via E-Mail e
                contatto telefonico.
              </p>
            </div>

            {errorMsg && (
              <p className="font-sarabun text-[length:calc(13px-2pt)] text-white leading-[1.5] -mt-2">                {errorMsg}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={status === "loading"}
              className={`bg-white flex items-center justify-center px-6 py-4 rounded-full self-start transition-all ${
                status === "loading"
                  ? "opacity-60 cursor-not-allowed"
                  : "cursor-pointer hover:opacity-90 active:scale-[0.98]"
              }`}
            >
              <span className="font-tiempos text-[length:calc(18px-2pt)] md:text-[length:calc(20px-2pt)] text-landing-primary whitespace-nowrap leading-none">
                {status === "loading" ? "Invio in corso…" : "Invia la tua richiesta"}
              </span>
            </button>
          </form>
        </div>
        </div>
        </div>
      </div>
    </section>
  );
}
