# Handoff – Landing Design della Moda Business & Management (IUAD)

Documento di passaggio di consegne per sviluppatori. Copre architettura, configurazione, flusso lead, analytics, build e deploy.

---

## 1. Cos’è questa landing

Landing promozionale Open Day / Orientamento per il **Corso Triennale di I Livello in Design della Moda, indirizzo Business & Management** (IUAD).

- **Stack**: React 18 + TypeScript + Vite 6 + Tailwind CSS 4
- **Backend form**: PHP (`public/submit.php`) → API Eduarth + email
- **URL produzione (base Vite)**: `/landing/design-della-moda-business-management/`
- **Cartella progetto**: `landing_openday/moda-business` (non la root del monorepo)

La landing è **config-driven**: sedi, date, modalità Open Day/Orientamento, testi footer e payload API si gestiscono principalmente da un unico JSON.

---

## 2. Quick start locale

### Prerequisiti

- Node.js 18+
- npm (o pnpm)
- PHP 8.0+ (solo per testare l’invio form)

### Setup

```bash
cd landing_openday/moda-business
npm install
cp .env.example .env
# Compila .env con token Eduarth e email
npm run dev
```

Frontend: `http://localhost:5173`

### Form in locale (PHP)

`vite.config.ts` fa proxy di `submit.php` verso `http://localhost:8888`.

In un secondo terminale:

```bash
cd public
php -S localhost:8888
```

Senza PHP avviato, la UI carica ma l’invio form fallisce.

### Comandi

| Comando | Uso |
|---------|-----|
| `npm run dev` | Dev server + HMR |
| `npm run build` | Build produzione in `dist/` |
| `npm run preview` | Anteprima della build |

---

## 3. Mappa file principali

```
moda-business/
├── index.html                          # Shell HTML, SEO, GTM, Meta Pixel
├── vite.config.ts                      # base path, proxy PHP, copia config/logo in dist
├── package.json
├── .env / .env.example                 # Token API + email (non committare .env)
├── public/
│   ├── submit.php                      # Handler form → Eduarth + email + redirect
│   └── grazie-per-aver-compilato-il-form.html
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx                     # Composizione sezioni
│   │   ├── config/
│   │   │   ├── openday-config.json     # ★ CONFIG ATTIVA (unica sorgente)
│   │   │   └── openday-config.example.json
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # ★ Hero + form + logica Open Day/Orientamento
│   │   │   ├── Header.tsx / Footer.tsx
│   │   │   ├── TextBlock, CourseBlock, CarouselBlock, …
│   │   │   └── FashionIcon.tsx
│   │   └── utils/
│   │       ├── validation.ts           # Validazione campi form
│   │       └── preload.ts              # Prefetch thank-you + tracking form
│   ├── assets/                         # Logo, font, SVG icona
│   └── styles/                         # theme / Tailwind / fonts
└── Handoff/
    └── HANDOFF.md                      # Questo documento
```

### Chi fa cosa

| Area | File |
|------|------|
| Config sedi/date/modalità | `src/app/config/openday-config.json` |
| UI form + hero dinamici | `src/app/components/HeroSection.tsx` |
| Invio lead + email | `public/submit.php` |
| Pagina ringraziamento | `public/grazie-per-aver-compilato-il-form.html` |
| Tracking eventi form | `src/app/utils/preload.ts` |
| GTM / Pixel / SEO | `index.html` (+ mirror in thank-you) |
| Path deploy / build | `vite.config.ts` |
| Contatti footer | `openday-config.json` → `footer.contacts` letto da `Footer.tsx` |

---

## 4. Architettura a colpo d’occhio

```
[Browser]
   │  React SPA (Vite)
   │  form POST JSON → submit.php
   ▼
[submit.php]
   ├─ legge openday-config.json (dev: src/…, prod: dist/config/…)
   ├─ valida sede / data / modalità Orientamento
   ├─ POST API Eduarth (Bearer token da .env)
   ├─ invia 2 email HTML (utente + accademia)
   └─ JSON { success, redirect: "grazie-per-aver-compilato-il-form.html?sede=&data=&tipo=" }
   ▼
[Thank-you page]
   └─ mostra riepilogo + tracking Lead / dataLayer
```

In **build**, il plugin Vite `copyDeployAssets`:

1. copia `openday-config.json` → `dist/config/openday-config.json` (serve a PHP)
2. copia `src/assets/logo_iuad_black.png` → `dist/assets/images/logo_iuad_black.png` (thank-you + email)

In **dev**, middleware Vite espone il logo su `/assets/images/logo_iuad_black.png`.

---

## 5. Configurazione operativa (`openday-config.json`)

File: `src/app/config/openday-config.json`  
Riferimento completo: `openday-config.example.json`

Dopo ogni modifica: rebuild e redeploy (il JSON finisce in `dist/config/`).

### Campi root

| Campo | Ruolo |
|-------|--------|
| `requestDescription` | Descrizione richiesta inviata a Eduarth |
| `course` | Array corsi API (slug/testo atteso da Eduarth) |
| `courseMailLabel` | Nome corso leggibile in email / thank-you |
| `is_orientamento` | **Globale**: se `true`, tutta la landing è Orientamento |
| `origin` | Tag origine lead, tipicamente `["website","landing","openday"]` |
| `campuses` | Elenco sedi |
| `footer.contacts` | Contatti footer |

### Campi sede (`campuses[]`)

| Campo | Ruolo |
|-------|--------|
| `id` | ID interno UI (es. `milano`) |
| `label` | Etichetta mostrata (es. `Milano`) |
| `apiValue` | Valore API Eduarth: di solito `Milano` o `Napoli` |
| `address` | Indirizzo in hero / email |
| `mode` | Opzionale: `"online"` → testo “Online, in inglese” |
| `is_orientamento` | Orientamento **solo su questa sede** |
| `sessions` | Date Open Day; `[]` se sede solo Orientamento |

### Campi sessione (`sessions[]`)

| Campo | Ruolo |
|-------|--------|
| `id` | ID univoco (es. `milano-1`) |
| `apiDateTime` | Formato `YYYY-MM-DD HH:mm` → va in `open_day_date` API |
| `label` | Opzionale, solo display (es. `"In sede"`, `"(inglese)"`) **non** inviato all’API |

Una sede è in **Orientamento** se:

```text
is_orientamento (root) === true  OR  campus.is_orientamento === true
```

---

## 6. Logica Open Day / Orientamento (casi A / B / C)

Implementata in `HeroSection.tsx` (frontend) e `submit.php` (backend). Devono restare allineate.

### A) Open Day puro

- Root `is_orientamento: false`
- Tutte le sedi `is_orientamento: false` con `sessions` valorizzate

Comportamento:

- Titolo form: **Registrati**
- Hero: sede + indirizzo + date
- Campo Data abilitato
- API: `open_day_date` = datetime scelto, `origin` con `openday`
- Email / thank-you: modalità Open Day

### B) Orientamento generico

- Root `is_orientamento: true`

Comportamento:

- Titolo form: **Prenota**
- Hero intro: testo team di orientamento
- Frase “Compila il form e prenota il tuo orientamento personalizzato”
- Sedi senza date
- Campo Data **nascosto**
- Submit: `open_day_date = "Da definire"`
- API: in `origin`, `openday` → `orientamento`
- Email / thank-you: modalità Orientamento

### C) Misto (sede Open Day + sede Orientamento)

- Root `is_orientamento: false`
- Alcune sedi `is_orientamento: true` (di solito `sessions: []`)
- Altre sedi Open Day con sessioni

Comportamento:

- Titolo form: **Prenota** (se esiste almeno una sede Orientamento)
- Hero: Open Day → date; Orientamento → solo label + indirizzo
- Campo Data **sempre montato** (niente mount/unmount al cambio sede):
  - Open Day → enabled + opzioni sessioni
  - Orientamento → disabled + “Da definire”
  - Nessuna sede → disabled + “Seleziona prima la sede”
- Lead/email/thank-you dipendono dalla **sede selezionata**

### Helper frontend (concetto)

```ts
isCampusOrientamento(campus) = global || campus.is_orientamento
campusNeedsDateField(campus) = !isCampusOrientamento(campus) && sessions.length > 0
HIDE_DATE_FIELD = global === true   // solo caso B nasconde la Data
```

---

## 7. Flusso form e payload Eduarth

1. Utente compila il form in `HeroSection`
2. Validazione client (`validation.ts` + privacy + sede/data)
3. `POST` JSON a `{BASE_URL}submit.php`
4. PHP valida di nuovo contro config
5. Chiamata API:
   - Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
   - Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`
6. Email utente + email accademia
7. Redirect a thank-you con query `sede`, `data`, `tipo`

### Payload tipico

```json
{
  "location": "Milano",
  "request_description": "Richiesta da Landing",
  "first_name": "...",
  "last_name": "...",
  "email": "...",
  "phone_number": "...",
  "lang": "it",
  "course": ["..."],
  "origin": ["website", "landing", "openday"],
  "how_you_knows": 6,
  "open_day_date": "2026-12-12 11:00"
}
```

In Orientamento: `open_day_date` è `"Da definire"` e `origin` contiene `orientamento` al posto di `openday`.

La `label` di sessione **non** entra nel payload: solo display (hero, select, email, thank-you).

### Variabili `.env`

| Chiave | Uso |
|--------|-----|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer staging |
| `API_TOKEN_PRODUCTION` | Bearer production |
| `EMAIL_FROM` | Mittente |
| `EMAIL_FROM_NAME` | Nome mittente |
| `EMAIL_TO_ACADEMY` | Destinatario notifica interna |

---

## 8. Thank-you page

File: `public/grazie-per-aver-compilato-il-form.html`

Query attese:

- `sede` – label sede
- `data` – data formattata o `Da definire`
- `tipo` – `openday` \| `orientamento`

Adatta titolo, messaggio, riga “Tipo richiesta”, label data e eventi tracking.

Prefetch: `src/app/utils/preload.ts` dopo interazione col form.

---

## 9. Analytics e privacy

Presenti in `index.html` e nella thank-you:

| Tool | Stato | ID / note |
|------|--------|-----------|
| **GTM** | Attivo | `GTM-WC7LGZ4B` (head + noscript body) |
| **Meta Pixel** | Attivo | `200101197259749` |
| **Iubenda** | Commentato / disattivato | lasciato nel file per eventuale ripristino |
| **gtag Google Ads diretto** | Commentato | conversioni da gestire via GTM |

Eventi form (via `preload.ts` → `fbq` + `dataLayer`):

- `FormStarted`, `FormSubmitted`, `FormSuccess`, `FormError`

Thank-you:

- `thankyou_openday` / `thankyou_orientation` su `dataLayer`
- `Lead` su Meta Pixel

---

## 10. UI sezioni (ordine in pagina)

Da `App.tsx`:

1. `Header` – logo brand SVG + CTA “Prenota ora” → scroll a `#form-section`
2. `HeroSection` – copy + form
3. `TextBlock`
4. `CoppiaCreativaBlock`
5. `CourseBlock`
6. `CarouselBlock`
7. `PlusBlock`
8. `TestimonialBlock`
9. `Footer` – contatti da config

Icona decorativa: `FashionIcon` → `src/assets/fashion_icon.svg`.

Logo thank-you / email: `src/assets/logo_iuad_black.png`.

---

## 11. Build e deploy

### Build

```bash
npm run build
```

Output in `dist/`:

- asset hashed JS/CSS/immagini
- `submit.php` e thank-you (da `public/`)
- `config/openday-config.json` (copiato dal plugin)
- `assets/images/logo_iuad_black.png` (copiato dal plugin)

### Base path

In `vite.config.ts`:

```ts
base: command === 'build' ? '/landing/design-della-moda-business-management/' : '/'
```

Se cambia il path su hosting, aggiornare **questo** valore (e allineare meta canonical/OG in `index.html` se ancora su path storici).

### Checklist post-deploy

1. `.env` presente sul server accanto a dove PHP risolve i path (tipicamente root progetto / accanto a `public` in dev; in prod dipende da come si pubblica `dist`)
2. PHP può leggere `config/openday-config.json` e `.env`
3. Token Eduarth corretti per l’ambiente
4. Form end-to-end: submit → email → thank-you
5. GTM / Pixel su rete senza adblock

---

## 12. Operazioni ricorrenti

### Cambiare date Open Day

1. Modifica `sessions[].apiDateTime` (e eventualmente `label`) in `openday-config.json`
2. `npm run build` + deploy `dist`

### Passare tutta la landing in Orientamento

```json
"is_orientamento": true
```

### Solo una sede in Orientamento (misto)

```json
"is_orientamento": false,
"campuses": [
  { "id": "milano", "is_orientamento": false, "sessions": [ ... ] },
  { "id": "napoli", "is_orientamento": true, "sessions": [] }
]
```

### Nascondere una sede

Rimuovi l’oggetto da `campuses`, oppure (in Open Day) lascia `sessions: []` **e** `is_orientamento: false` (non compare).

### Aggiornare contatti footer

Modifica `footer.contacts` nel JSON.

---

## 13. Gotcha / trappole

1. **Config doppia lettura**: frontend importa il JSON a build-time; PHP lo legge a runtime da `dist/config/`. Dopo ogni cambio JSON serve rebuild.
2. **`apiValue`**: deve combaciare con i valori accettati da Eduarth (`Milano` / `Napoli`).
3. **Label sessione ≠ API**: cambiare solo `label` non altera `open_day_date`.
4. **Campo Data in mixed**: non deve sparire/ricomparire al cambio sede; solo enable/disable.
5. **Logo**: non mettere URL esterni WordPress; usare asset locale + copia in build.
6. **Thank-you filename**: `grazie-per-aver-compilato-il-form.html` (non più `grazie.html`).
7. **Proxy PHP**: in local serve `php -S localhost:8888` nella cartella `public`.
8. **Meta OG/canonical** in `index.html` possono ancora citare path storici (`design-moda-business`); verificare allineamento con `base` Vite e URL reale di produzione.

---

## 14. Documentazione correlata nel repo

| File | Contenuto |
|------|-----------|
| `README.md` | Setup generale (alcuni path/nomi possono essere leggermente datati) |
| `OTTIMIZZAZIONI.md` / `RIEPILOGO_OTTIMIZZAZIONI.md` | Note performance |
| `ASSETS.md` / `ESPORTA-IMMAGINI.md` | Asset |
| `DEPENDENCIES.md` | Dipendenze |
| `guidelines/Guidelines.md` | Linee guida progetto |

In caso di conflitto, **questo handoff** e il codice attuale (`HeroSection`, `submit.php`, `openday-config.json`, `vite.config.ts`) sono la fonte di verità.

---

## 15. Checklist handoff tecnico

- [ ] Accesso repo + hosting dove vive `dist`
- [ ] Token Eduarth staging/production
- [ ] Caselle email mittente/destinatario
- [ ] Accesso container GTM `GTM-WC7LGZ4B`
- [ ] Sapere come aggiornare `openday-config.json` e rideployare
- [ ] Aver testato i 3 casi A/B/C almeno una volta
- [ ] Aver verificato form → API → email → thank-you in staging

---

*Ultimo aggiornamento documento: handoff iniziale per passaggio di consegne landing moda-business.*
