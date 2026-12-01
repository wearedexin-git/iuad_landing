# Handoff – Landing Design della Moda | IUAD

Documento di passaggio di consegne per sviluppatori. Copre architettura, configurazione, flusso form/API, modalità Open Day / Orientamento, analytics e deploy.

---

## 1. Cos’è questo progetto

Landing page promozionale per il **Corso Triennale di I Livello in Design della Moda** (IUAD), con form di iscrizione a:

- **Open Day** (sede + data/orario)
- **Orientamento** (sede, data = `"Da definire"`)

Stack:

| Layer | Tecnologia |
|---|---|
| Frontend | React 18 + TypeScript + Vite 6 + Tailwind 4 |
| Backend form | PHP (`public/submit.php`) |
| CRM / lead | API Eduarth (`leads/steps/create`) |
| Email | `mail()` PHP (conferma utente + notifica academy) |

**Path di produzione (base Vite):** `/landing/design-della-moda/`

Cartella di lavoro del progetto: `landing_openday/moda` (non la root del monorepo).

---

## 2. Quick start locale

### Prerequisiti

- Node.js 18+
- npm (o pnpm)
- PHP 8.0+ (per il submit)

### Setup

```bash
cd landing_openday/moda
npm install
cp .env.example .env
# Compila .env con token Eduarth e email
npm run dev
```

Frontend: `http://localhost:5173`

### PHP in locale (obbligatorio per testare il form)

In un secondo terminale:

```bash
cd landing_openday/moda/public
php -S localhost:8888
```

Vite proxya `submit.php` verso `localhost:8888` (vedi `vite.config.ts`).

### Build

```bash
npm run build      # output in dist/
npm run preview    # anteprima build
```

Durante la build:

- `openday-config.json` viene copiato in `dist/config/`
- i font `.woff2` da `src/assets/fonts/` vengono copiati in `dist/assets/fonts/` (per la thank-you page)

---

## 3. Mappa file principali

```
moda/
├── index.html                          # Shell HTML, SEO, GTM noscript, Pixel noscript
├── vite.config.ts                      # base path, proxy PHP, copy config/fonts
├── .env / .env.example                 # API + email (NON commitare .env)
├── package.json
│
├── src/
│   ├── main.tsx                        # Entry React
│   ├── app/
│   │   ├── App.tsx                     # Layout sezioni landing
│   │   ├── config/
│   │   │   ├── openday-config.json     # ★ CONFIG OPERATIVA (sedi, date, flag)
│   │   │   ├── openday-config.example.json
│   │   │   └── thank-you-page.ts       # Nome file thank-you
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # ★ Hero + form + logica Open Day/Orientamento
│   │   │   ├── Header.tsx / Footer.tsx
│   │   │   ├── TextBlock.tsx, CoppiaCreativaBlock.tsx, CourseBlock.tsx,
│   │   │   │   CarouselBlock.tsx, PlusBlock.tsx, TestimonialBlock.tsx
│   │   │   ├── LazyImage.tsx, FashionIcon.tsx, CTAButton.tsx, …
│   │   │   └── ui/                     # Libreria UI (molti componenti non usati in landing)
│   │   ├── utils/
│   │   │   ├── validation.ts           # Validazione form
│   │   │   └── preload.ts              # Prefetch thank-you + tracking form
│   │   └── hooks/usePrefersReducedMotion.ts
│   ├── assets/                         # Immagini, SVG, fonts (woff2)
│   └── styles/                         # fonts.css, theme, tailwind
│
├── public/
│   ├── submit.php                      # ★ Backend: validazione, Eduarth, email, redirect
│   ├── grazie-per-aver-compilato-il-form.html  # Thank-you
│   ├── assets/
│   │   ├── deferred-analytics.js       # GTM + Meta Pixel differiti (post-load)
│   │   ├── logo_iuad_black.png
│   │   └── video/…                     # Video corso (se presente)
│   └── .htaccess                       # Cache asset statici (Apache)
│
└── Handoff/
    └── HANDOFF.md                      # Questo documento
```

### Sezioni UI (ordine in `App.tsx`)

1. `Header` – logo + CTA “Prenota ora” → scroll a `#form-section`
2. `HeroSection` – copy + sedi/date + **form**
3. `TextBlock`
4. `CoppiaCreativaBlock` – immagine + copy
5. `CourseBlock` – copy + video lazy
6. `CarouselBlock` – esperienze studenti
7. `PlusBlock` – animazione scroll “plus”
8. `TestimonialBlock`
9. `Footer` – contatti da config

---

## 4. Configurazione operativa (`openday-config.json`)

**File:** `src/app/config/openday-config.json`  
**Template:** `src/app/config/openday-config.example.json`

È la **singola fonte di verità** per sedi, date, origin API, footer. Usata da:

- Frontend (`HeroSection`, `Footer`) – import ES module
- Backend (`submit.php`) – lettura JSON a runtime  
  - Dev: `../src/app/config/openday-config.json`  
  - Prod: `dist/config/openday-config.json` (copiato in build)

### Schema essenziale

```json
{
  "is_orientamento": false,
  "requestDescription": "Richiesta da Landing",
  "course": ["corso triennale di i livello in design della moda"],
  "origin": ["website", "landing", "openday"],
  "campuses": [
    {
      "id": "milano",
      "label": "Milano",
      "apiValue": "Milano",
      "address": "Via Console Flaminio 19",
      "is_orientamento": false,
      "mode": "onsite",
      "sessions": [
        {
          "id": "milano-1",
          "apiDateTime": "2026-12-12 11:00",
          "label": "In sede"
        }
      ]
    }
  ],
  "footer": {
    "contacts": [
      { "title": "…", "phone": "…", "email": "…" }
    ]
  }
}
```

| Campo | Dove | Significato |
|---|---|---|
| `is_orientamento` | root | Orientamento **globale** (tutte le sedi) |
| `campuses[].is_orientamento` | sede | Orientamento **solo quella sede** |
| `campuses[].apiValue` | sede | Valore inviato a Eduarth come `location` |
| `campuses[].sessions[].apiDateTime` | sessione | Data/ora API: `YYYY-MM-DD HH:mm` |
| `campuses[].sessions[].label` | sessione | Testo opzionale dopo la data (es. `(inglese)`, `In sede`) |
| `campuses[].mode` | sede | Se `"online"` → in hero “Online, in inglese” |
| `origin` | root | Array origin Eduarth; in Orientamento `openday` → `orientamento` |
| `course` | root | Array corsi per API |
| `footer.contacts` | root | Contatti footer |

### Helper frontend (in `HeroSection.tsx`)

```ts
isCampusOrientamento(campus) = global || campus.is_orientamento
campusNeedsDateField(campus) = !isCampusOrientamento(campus) && sessions.length > 0
HIDE_DATE_FIELD = global === true   // solo Orientamento generico nasconde la Data
```

---

## 5. Modalità Open Day / Orientamento (casi A / B / C)

### A) Open Day puro

- Globale `false`, tutte le sedi `is_orientamento: false` con `sessions` valorizzate
- Titolo form: **Registrati**
- Hero: label + indirizzo + date (con eventuale `session.label`)
- Form: Data abilitata in base alla sede
- Submit: `open_day_date` = datetime selezionato
- API `origin`: resta `openday`
- Email / thank-you: Open Day

### B) Orientamento generico

- Globale `true`
- Titolo form: **Prenota**
- Hero intro: testo team di orientamento
- Hero: frase “Compila il form e prenota…” + sedi **senza date**
- Form: campo **Data nascosto**
- Submit: `open_day_date` = `"Da definire"`
- API `origin`: `openday` sostituito con `orientamento`
- Email / thank-you: Orientamento

### C) Orientamento su singola sede (misto)

- Globale `false`, alcune sedi `is_orientamento: true` (di solito `sessions: []`)
- Titolo form: **Prenota** (se esiste almeno una sede Orientamento)
- Hero: tutte le sedi; Open Day con date, Orientamento senza
- Form: Data **sempre montata** (no mount/unmount al cambio sede)
  - nessuna sede → disabilitata (“Seleziona prima la sede”)
  - sede Orientamento → disabilitata, valore `"Da definire"`
  - sede Open Day → abilitata con sessioni
- Submit / email / Eduarth dipendono dalla **sede selezionata**

### Validazione backend (`submit.php`)

Dopo aver risolto la sede:

```php
$isOrientamento = $isOrientamentoGlobal || !empty($selectedCampus['is_orientamento']);
```

- Orientamento → accetta solo `open_day_date = "Da definire"`
- Open Day con sessioni → data deve essere in `sessions` della sede
- Open Day senza sessioni → accetta `"Da definire"`
- Sempre invia `open_day_date` nel payload API
- Redirect thank-you: `?sede=…&data=…&tipo=openday|orientamento`

---

## 6. Flusso form end-to-end

```
[HeroSection form]
    │  POST JSON → submit.php
    │  { first_name, last_name, email, phone_number,
    │    how_you_knows, location, open_day_date }
    ▼
[submit.php]
    │  1. Legge openday-config.json
    │  2. Valida campi + sede + data (regole A/B/C)
    │  3. Costruisce origin (openday ↔ orientamento)
    │  4. POST Eduarth (Bearer token da .env)
    │  5. Se OK → email utente + email EMAIL_TO_ACADEMY
    │  6. JSON { success, redirect: "grazie-….html?…" }
    ▼
[grazie-per-aver-compilato-il-form.html]
    │  Legge query: sede, data, tipo
    │  Adatta copy + tracking (thankyou_openday | thankyou_orientation)
```

### Nome thank-you page

Costante unica: `src/app/config/thank-you-page.ts` → `grazie-per-aver-compilato-il-form.html`  
Allineata in `submit.php`, `preload.ts`, fallback redirect in `HeroSection`.

### Campi “Come ci hai conosciuto”

Valori numerici inviato come `how_you_knows` (mappa in `HeroSection` e `submit.php`):  
1 Passaparola, 2 Pubblicità, 3 Google, 4 Fiere, 5 Scuola, 6 Social, 7 Altro.

---

## 7. Ambiente (`.env`)

Copiare da `.env.example`. `submit.php` legge `../.env` rispetto a `public/`.

| Variabile | Uso |
|---|---|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer Eduarth staging |
| `API_TOKEN_PRODUCTION` | Bearer Eduarth production |
| `EMAIL_FROM` | Mittente |
| `EMAIL_FROM_NAME` | Nome mittente |
| `EMAIL_TO_ACADEMY` | Destinatario notifica interna (una email; multipli non ufficialmente supportati) |

Endpoint API:

- Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

**Nota:** se `mail()` fallisce, la submit resta `success: true` (errore solo in `error_log`). Il lead Eduarth è già creato.

---

## 8. Analytics e privacy

In `index.html` e thank-you:

- **Iubenda**: commentato / disattivato
- **GTM**: `GTM-WC7LGZ4B` caricato in differita via `public/assets/deferred-analytics.js` (dopo `window.load`)
- **Meta Pixel**: `200101197259749` nello stesso script differito (+ noscript in body)
- Vecchio GTM `GTM-TG4VGWW` e gtag Ads: commentati

Tracking form (`preload.ts` → `trackFormEvent`):

- Meta Pixel `fbq`
- `dataLayer` (eventi custom: FormStarted, FormSubmitted, FormSuccess, FormError, …)

Thank-you:

- `thankyou_openday` o `thankyou_orientation` su `dataLayer`
- `fbq('track', 'Lead', …)`

---

## 9. Asset e performance

- Font locali: `src/styles/fonts.css` (Tiempos Bold, Sarabun Light/Regular/Medium) – **niente Google Fonts**
- Immagini: preferire WebP/JPG ridimensionati; `LazyImage` con IntersectionObserver
- Video corso: lazy load quando entra in viewport (`CourseBlock`)
- Cache Apache: `public/.htaccess` (max-age lungo su js/css/immagini/font/video)

Vedi anche `OTTIMIZZAZIONI.md`, `ASSETS.md`, `ESPORTA-IMMAGINI.md` se presenti.

---

## 10. Deploy checklist

1. Aggiornare `openday-config.json` (sedi/date/flag) e verificare i 3 casi A/B/C in locale
2. `.env` in produzione con token **production** e `EMAIL_TO_ACADEMY` corretto
3. `npm run build`
4. Pubblicare contenuto di `dist/` sotto `/landing/design-della-moda/`
5. Verificare che sul server siano presenti:
   - `submit.php` (e `.htaccess` se Apache)
   - `config/openday-config.json`
   - `grazie-per-aver-compilato-il-form.html`
   - `assets/` (logo, deferred-analytics.js, video, fonts per thank-you)
6. PHP con `curl`, `mail()`, lettura filesystem abilitati
7. Smoke test: submit Open Day + submit Orientamento → email + lead Eduarth + thank-you `tipo=`

---

## 11. Operazioni ricorrenti (senza deploy “da codice”)

| Bisogno | Cosa fare |
|---|---|
| Cambiare date Open Day | Modificare `sessions` in `openday-config.json` → rebuild/deploy |
| Attivare Orientamento globale | `"is_orientamento": true` in root |
| Una sola sede in Orientamento | Globale `false` + su quella sede `"is_orientamento": true`, `sessions: []` |
| Label dopo la data (es. inglese) | `sessions[].label` |
| Contatti footer | `footer.contacts` |
| Destinatario email academy | `EMAIL_TO_ACADEMY` nel `.env` |

---

## 12. Trappole note / debiti tecnici

1. **Nome package** in `package.json` è ancora `landing-design-comunicazione` (legacy).
2. Meta OG/canonical in `index.html` possono ancora puntare a URL “design-della-comunicazione” – verificare SEO prima di go-live.
3. Molte dipendenze UI (`@radix-ui/*`, MUI, recharts, …) sono nel bundle potenziale ma **non usate** dalle sezioni landing; non rimuoverle senza audit.
4. Asset binari (jpg/mp4/woff2) possono non essere tutti in git – controllare `src/assets/` e `public/assets/` sul server.
5. `EMAIL_TO_ACADEMY` è una sola stringa; multipli destinatari non sono gestiti in modo robusto.
6. Non confondere `.env` di sviluppo con produzione; non commitare secret.

---

## 13. Contatti / riferimenti utili

- Config condivisa FE/BE: `src/app/config/openday-config.json`
- Logica form/UI: `src/app/components/HeroSection.tsx`
- Backend: `public/submit.php`
- Thank-you: `public/grazie-per-aver-compilato-il-form.html`
- Analytics differiti: `public/assets/deferred-analytics.js`
- README storico: `README.md` (alcune parti possono essere obsolete rispetto a questo handoff)

---

*Ultimo aggiornamento handoff: novembre 2026 – include logica Open Day / Orientamento globale + per sede, thank-you rinominata, GTM-WC7LGZ4B differito, Meta Pixel attivo.*
