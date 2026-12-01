# Handoff — Landing Design e Architettura degli Interni | IUAD

Documento di passaggio di consegne per sviluppatori. Descrive come funziona la landing, dove sono i file principali e come configurarla (Open Day / Orientamento, sedi, date, API, tracking, deploy).

**Path progetto (root di lavoro):**

```text
landing_openday/design-interni/
```

**URL di produzione (base Vite in build):**

```text
https://www.accademiamoda.it/landing/design-architettura-interni/
```

> Nota: in `index.html` alcuni meta OG/canonical puntano ancora a path “design-della-comunicazione”. Verificare e allineare prima di un go-live SEO se necessario.

---

## 1. Cos’è questa landing

Landing promozionale per il **Corso Triennale di I Livello in Design e Architettura degli Interni** (IUAD).

Funzioni principali:

1. Presentazione del corso (hero + sezioni marketing)
2. Form di prenotazione **Open Day** e/o **Orientamento**
3. Invio lead all’API **Eduarth**
4. Email di conferma (utente) + notifica (accademia)
5. Redirect a pagina thank-you con tracking conversioni

Stack:

| Layer | Tecnologia |
|---|---|
| Frontend | React 18 + TypeScript + Vite 6 |
| Styling | Tailwind CSS 4 |
| Animazioni | Motion |
| Backend form | PHP (`public/submit.php`) |
| Config operativa | `openday-config.json` + `.env` |

---

## 2. Avvio locale

### Prerequisiti

- Node.js 18+
- npm
- PHP 8.0+

### Setup

```bash
cd landing_openday/design-interni
npm install
cp .env.example .env
# Compila .env con token Eduarth e email
```

### Due terminali obbligatori (per testare il form)

**Terminale 1 — PHP** (porta usata dal proxy Vite):

```bash
cd landing_openday/design-interni/public
php -S localhost:8888
```

**Terminale 2 — Vite:**

```bash
cd landing_openday/design-interni
npm run dev
```

Apri: `http://localhost:5173`

Se PHP non è avviato, il submit fallisce con errori di proxy (`ECONNREFUSED` su `/submit.php`).

### Comandi utili

```bash
npm run dev       # sviluppo
npm run build     # build production → cartella dist/
npm run preview   # anteprima della build
```

---

## 3. Struttura file principali

```text
design-interni/
├── index.html                          # Shell HTML, SEO, GTM, Meta Pixel
├── vite.config.ts                      # base path, proxy PHP, copy config
├── package.json
├── .env / .env.example                 # token API + email (NON commitare .env)
├── public/
│   ├── submit.php                      # backend: validazione, Eduarth, email, redirect
│   ├── grazie-per-aver-compilato-il-form.html
│   └── assets/                         # logo email, ecc.
├── src/
│   ├── main.tsx                        # entry React
│   ├── app/
│   │   ├── App.tsx                     # composizione sezioni pagina
│   │   ├── config/
│   │   │   ├── openday-config.json     # ★ CONFIG OPERATIVA (sedi, date, mode)
│   │   │   └── landing-config.ts       # helper Open Day / Orientamento
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # ★ hero + form
│   │   │   ├── Header.tsx / Footer.tsx
│   │   │   ├── TextBlock.tsx, CourseBlock.tsx, CarouselBlock.tsx, ...
│   │   │   └── LampIcon.tsx            # icona brand interni
│   │   └── utils/
│   │       ├── validation.ts           # validazione campi form
│   │       └── preload.ts              # prefetch thank-you + trackFormEvent
│   ├── assets/                         # immagini, font
│   └── styles/                         # CSS / Tailwind
└── Handoff/
    └── HANDOFF.md                      # questo documento
```

### Mappa “dove tocco cosa”

| Obiettivo | File |
|---|---|
| Cambiare sedi / date / Open Day vs Orientamento | `src/app/config/openday-config.json` |
| Logica form / testi hero legati alla modalità | `src/app/components/HeroSection.tsx` |
| Helper modalità (globale + per sede) | `src/app/config/landing-config.ts` |
| Payload API, validazione, email | `public/submit.php` |
| Pagina ringraziamento + conversioni | `public/grazie-per-aver-compilato-il-form.html` |
| Contatti footer | `openday-config.json` → `footer.contacts` + `Footer.tsx` |
| Tracking head (GTM / Pixel) | `index.html` (+ thank-you) |
| Path deploy / proxy locale | `vite.config.ts` |
| Sezioni marketing (ordine pagina) | `src/app/App.tsx` |

---

## 4. Flusso utente end-to-end

```text
1. Utente apre landing
2. Compila form in HeroSection
3. POST JSON → submit.php
4. submit.php:
   - legge openday-config.json
   - valida sede/data/modalità
   - chiama API Eduarth /api/leads/steps/create
   - invia email utente + accademia
   - risponde JSON con redirect
5. Browser va a grazie-per-aver-compilato-il-form.html?sede=...&data=...&tipo=...
6. Thank-you mostra riepilogo e spara eventi Meta / dataLayer
```

Payload tipico inviato dal frontend:

```json
{
  "first_name": "...",
  "last_name": "...",
  "email": "...",
  "phone_number": "...",
  "how_you_knows": "6",
  "location": "Milano",
  "open_day_date": "2026-12-12 11:00"
}
```

In Orientamento, `open_day_date` è sempre:

```text
Da definire
```

---

## 5. Configurazione operativa (`openday-config.json`)

**File unico di verità** condiviso da frontend e backend:

```text
src/app/config/openday-config.json
```

In build, il plugin Vite `copy-openday-config` lo copia in:

```text
dist/config/openday-config.json
```

così `submit.php` in produzione lo trova accanto alla build.

### Campi root

| Campo | Ruolo |
|---|---|
| `requestDescription` | Descrizione richiesta inviata a Eduarth |
| `is_orientamento` | Flag **globale** Orientamento (tutte le sedi) |
| `course` | Array corsi Eduarth (es. `["design e architettura degli interni"]`) |
| `origin` | Array origin Eduarth (es. `["website","landing","openday"]`) |
| `campuses` | Elenco sedi |
| `footer.contacts` | Contatti footer |

### Campi sede (`campuses[]`)

| Campo | Ruolo |
|---|---|
| `id` | ID interno UI (es. `milano`) |
| `label` | Label UI (es. `Milano`) |
| `apiValue` | Valore API Eduarth (**`Milano` / `Napoli`**) |
| `address` | Indirizzo mostrato in hero/email |
| `is_orientamento` | Flag Orientamento **solo per questa sede** |
| `sessions` | Date Open Day |
| `mode` | Opzionale: `"online"` / `"onsite"` |

### Campi sessione (`sessions[]`)

| Campo | Ruolo |
|---|---|
| `id` | ID interno |
| `apiDateTime` | Formato `YYYY-MM-DD HH:mm` (inviato a Eduarth) |
| `label` | Opzionale, stampato dopo la data (es. `"In sede"`, `"(inglese)"`) |

Esempio risultato UI: `12 dicembre 2026, ore 11:00 In sede`

---

## 6. Logica Open Day / Orientamento

Implementata in `landing-config.ts` (frontend) e `submit.php` (backend). Devono restare allineate.

### Helper frontend

- `IS_ORIENTAMENTO_GLOBAL` → `openday-config.is_orientamento === true`
- `isCampusOrientamento(campus)` → globale **OR** `campus.is_orientamento`
- `campusNeedsDateField(campus)` → sede Open Day con almeno 1 sessione
- `HIDE_DATE_FIELD` → solo se Orientamento **globale**
- `DATE_TO_DEFINE = "Da definire"`

### Caso A — Open Day puro

```json
"is_orientamento": false,
"campuses": [
  { "id": "milano", "is_orientamento": false, "sessions": [ ... ] },
  { "id": "napoli", "is_orientamento": false, "sessions": [ ... ] }
]
```

- Titolo form: **Registrati**
- Hero: sede + indirizzo + date
- Form: campo Data abilitato (sezioni Open Day)
- API `origin`: resta `openday`
- `open_day_date`: data reale

### Caso B — Orientamento globale

```json
"is_orientamento": true
```

- Titolo form: **Prenota**
- Hero intro: testo team di orientamento
- Frase: “Compila il form e prenota il tuo orientamento personalizzato”
- Sedi: label + indirizzo, **senza date**
- Campo Data: **nascosto**
- API `origin`: `openday` → `orientamento`
- `open_day_date`: `"Da definire"`

### Caso C — Misto (una sede Open Day, una Orientamento)

```json
"is_orientamento": false,
"campuses": [
  {
    "id": "milano",
    "is_orientamento": false,
    "sessions": [{ "id": "milano-1", "apiDateTime": "2026-12-12 11:00" }]
  },
  {
    "id": "napoli",
    "is_orientamento": true,
    "sessions": []
  }
]
```

- Titolo form: **Prenota** (perché esiste almeno una sede Orientamento)
- Hero:
  - sede Open Day → date visibili
  - sede Orientamento → solo indirizzo
- Campo Data: **sempre montato** (niente layout saltellante)
  - Open Day → abilitato con sessioni
  - Orientamento → disabilitato, valore `Da definire`
  - nessuna sede → disabilitato (“Seleziona prima la sede”)
- Lead/email/thank-you dipendono dalla **sede selezionata**

### Regole pratiche

1. Sede Orientamento: di solito `"sessions": []`
2. Sede Open Day: almeno una sessione con `apiDateTime`
3. Non hardcodare solo frontend: il backend ricalcola `isOrientamento` dalla sede scelta
4. Dopo ogni modifica config: `npm run build` e ridistribuisci anche `dist/config/openday-config.json`

---

## 7. Form (`HeroSection.tsx`)

Il form vive nell’hero (`#form-section`).

Campi:

- Nome, Cognome, Email, Telefono
- Sede (se più di una sede attiva)
- Data (nascosta solo in Orientamento globale)
- Come ci hai conosciuto (`how_you_knows`: codici numerici Eduarth)
- Privacy (checkbox obbligatorio)

Validazione:

- client: `src/app/utils/validation.ts`
- server: `public/submit.php` (whitelist sede/data)

Tracking form (`preload.ts`):

- eventi tipo `FormStarted`, `FormSubmitted`, `FormSuccess`, `FormError`
- inviati a Meta Pixel (`fbq`), `dataLayer` (GTM), `gtag` se presente

---

## 8. Backend (`public/submit.php`)

### Ambiente

Legge `.env` nella root progetto:

| Variabile | Uso |
|---|---|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer token staging |
| `API_TOKEN_PRODUCTION` | Bearer token production |
| `EMAIL_FROM` | Mittente |
| `EMAIL_FROM_NAME` | Nome mittente |
| `EMAIL_TO_ACADEMY` | Destinatario notifica interna |

Endpoint Eduarth:

- staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

### Path config lato PHP

1. Produzione: `__DIR__/config/openday-config.json` (copiato in `dist/config/` dalla build)
2. Dev fallback: `__DIR__/../src/app/config/openday-config.json`

### Validazione modalità

Dopo risoluzione sede:

```php
$isOrientamento = $isOrientamentoGlobal || !empty($selectedCampus['is_orientamento']);
```

- Orientamento → accetta solo `open_day_date = "Da definire"`
- Open Day con sessioni → data deve essere nella whitelist della sede
- Open Day senza sessioni → accetta `"Da definire"`
- Origin API: se Orientamento, sostituisce `openday` → `orientamento`

### Email

- Utente: conferma iscrizione/prenotazione
- Accademia: notifica lead
- Subject e “Tipo Richiesta” dinamici (Open Day / Orientamento)
- Riga data sempre presente (label “Data Open Day:” oppure “Data:”)

### Redirect thank-you

```text
grazie-per-aver-compilato-il-form.html?sede=Milano&data=...&tipo=openday
```

oppure `tipo=orientamento`.

---

## 9. Thank-you page

File:

```text
public/grazie-per-aver-compilato-il-form.html
```

Legge query string:

- `sede`
- `data`
- `tipo` (`openday` / `orientamento`; accetta anche varianti legacy)

Adatta:

- titolo pagina
- messaggio intro
- label “Tipo richiesta”
- label data
- `document.title`
- tracking:
  - Meta `Lead`
  - `dataLayer` event: `thankyou_openday` oppure `thankyou_orientation`

Riferimenti frontend al path thank-you:

- fallback redirect in `HeroSection.tsx`
- preload in `src/app/utils/preload.ts`
- redirect JSON in `submit.php`

---

## 10. Tracking / Analytics

| Tool | Dove | ID / note |
|---|---|---|
| Google Tag Manager | `index.html` + thank-you | `GTM-WC7LGZ4B` |
| Meta Pixel | `index.html` + thank-you | `200101197259749` |
| Google Ads (gtag) | commentato / disattivato | `AW-1001604186` |
| Iubenda | commentato / disattivato | — |

Eventi form custom via `trackFormEvent` → Pixel + dataLayer (+ gtag se disponibile).

---

## 11. Design system (interni)

Colori principali usati in pagina:

- Verde chiaro bg: `#D2E8DB`
- Verde brand / CTA card: `#719E85`
- Testo scuro: `#201f1f`

Font:

- Display: **Tiempos Headline** (locale in `src/assets/fonts`)
- Body: **Sarabun** (Google Fonts + locali)

Icona tipica della landing: `LampIcon` (non Eye/Fashion delle altre landing).

Ordine sezioni in `App.tsx`:

1. Header  
2. HeroSection (form)  
3. TextBlock  
4. CoppiaCreativaBlock  
5. CourseBlock  
6. CarouselBlock  
7. PlusBlock  
8. TestimonialBlock  
9. Footer  

---

## 12. Deploy

### Build

```bash
npm run build
```

Output: cartella `dist/`

Contenuto rilevante da pubblicare:

- asset HTML/JS/CSS hashed
- `submit.php` (da `public/`)
- `grazie-per-aver-compilato-il-form.html`
- `config/openday-config.json` (generato dal plugin)
- `assets/` pubblici (logo email, ecc.)
- `.env` sul server (non in git) raggiungibile da `submit.php` come `__DIR__/../.env`

### Base path

In `vite.config.ts`:

- dev: `base: '/'`
- build: `base: '/landing/design-architettura-interni/'`

Se cambia il path di pubblicazione, aggiornare `vite.config.ts` e i meta URL in `index.html`.

### Checklist post-deploy

1. Aprire landing in produzione
2. Submit test su **staging** Eduarth
3. Verificare email utente + accademia
4. Verificare redirect thank-you con `sede` / `data` / `tipo`
5. Controllare GTM/Pixel in preview/debug
6. Verificare che `dist/config/openday-config.json` sia aggiornato

---

## 13. Checklist operativa ricorrente

### Cambio date Open Day

1. Modifica `sessions[].apiDateTime` (e opzionale `label`) in `openday-config.json`
2. `npm run build`
3. Deploy `dist/` (incluso `config/openday-config.json`)

### Passare a Orientamento globale

1. `"is_orientamento": true` in root config
2. Build + deploy
3. Verifica: Data nascosta, origin `orientamento`, thank-you `tipo=orientamento`

### Orientamento solo su una sede

1. Root `"is_orientamento": false`
2. Sulla sede: `"is_orientamento": true`, `"sessions": []`
3. Sull’altra: Open Day con sessioni
4. Build + deploy
5. Test submit su entrambe le sedi (origin e email diversi)

---

## 14. Problemi comuni

| Sintomo | Causa tipica | Fix |
|---|---|---|
| Submit fallisce in locale | PHP non in ascolto su `:8888` | Avviare `php -S localhost:8888` in `public/` |
| 422 “Sede non valida” | `apiValue` non allineato a config | Usare esattamente `Milano` / `Napoli` |
| 422 data non valida | data non in `sessions` della sede | Allineare config e rebuild |
| Email non partono | `.env` / mail server | Controllare `EMAIL_*` e log PHP |
| Config prod “vecchia” | manca `dist/config/openday-config.json` | Rebuild e deploy config |
| Form senza sedi | tutte le sedi Open Day con `sessions: []` e senza flag orientamento | Aggiungere sessioni o `is_orientamento` |

---

## 15. Cosa non fare

- Non semplificare la logica globale + per sede
- Non gestire Orientamento solo in frontend
- Non hardcodare sedi/date nei componenti (usare sempre `openday-config.json`)
- Non commitare `.env` con token
- Non rinominare la thank-you page senza aggiornare `submit.php`, `HeroSection.tsx`, `preload.ts`

---

## 16. Riferimenti rapidi codice

- Config: `src/app/config/openday-config.json`
- Helper modalità: `src/app/config/landing-config.ts`
- Form/hero: `src/app/components/HeroSection.tsx`
- Backend: `public/submit.php`
- Thank-you: `public/grazie-per-aver-compilato-il-form.html`
- Tracking head: `index.html`
- Build/proxy/base: `vite.config.ts`
- Env template: `.env.example`

---

*Documento generato per handoff interno IUAD — landing Design e Architettura degli Interni.*
