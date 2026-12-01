# Handoff – Landing Game Design | IUAD

Documento di passaggio di consegne per sviluppatori.  
Scope: come funziona la landing, come si configura, dove sono i file principali, flussi form/API/email/analytics.

**Percorso progetto:** `landing_openday/game-design/`  
**URL produzione (base Vite):** `/landing/game-design/`  
**Corso:** Game Design (triennale I livello)

---

## 1. Cos’è questa landing

Landing promozionale Open Day / Orientamento per il corso **Game Design** IUAD.

- Frontend React (Vite + Tailwind)
- Form di lead capture nell’hero
- Backend PHP (`submit.php`) che:
  1. valida i dati
  2. crea/aggiorna il lead su API Eduarth
  3. invia email utente + email accademia
  4. redirect alla thank-you page

La stessa landing può funzionare in tre modalità (vedi §5):

| Caso | Config | Comportamento |
|------|--------|---------------|
| **A** Open Day puro | `is_orientamento` globale `false`, sedi con `sessions` | Form con date, origin `openday` |
| **B** Orientamento generico | `is_orientamento` globale `true` | Senza date, origin `orientamento`, data `"Da definire"` |
| **C** Misto | globale `false`, alcune sedi `is_orientamento: true` | Data sempre visibile; per sede Orientamento disabilitata con `"Da definire"` |

---

## 2. Stack e prerequisiti

| Layer | Tecnologia |
|-------|------------|
| UI | React 18, TypeScript |
| Build | Vite 6 |
| CSS | Tailwind CSS 4 |
| Motion | Motion (Framer Motion fork) |
| Backend form | PHP 8+ (`mail()` nativo, **niente SMTP nel progetto**) |
| Lead CRM | API Eduarth `/api/leads/steps/create` |

**Prerequisiti locali**

- Node.js 18+
- npm (o pnpm)
- PHP 8.0+ (solo per testare il submit)

---

## 3. Avvio rapido

```bash
cd landing_openday/game-design
npm install
cp .env.example .env
# Compila i token Eduarth e le email in .env

# Terminale 1 – frontend
npm run dev
# → http://localhost:5173

# Terminale 2 – PHP (proxy Vite → localhost:8888)
cd public
php -S localhost:8888
```

| Comando | Uso |
|---------|-----|
| `npm run dev` | Dev server + HMR |
| `npm run build` | Build produzione in `dist/` |
| `npm run preview` | Preview della build |

In build, `base` è `/landing/game-design/` (vedi `vite.config.ts`).

---

## 4. Struttura file principali

```
game-design/
├── index.html                          # Shell HTML, SEO, GTM, Meta Pixel
├── vite.config.ts                      # base path, proxy PHP, copy config
├── package.json
├── .env / .env.example                 # Token API + email (NON committere .env)
├── public/
│   ├── submit.php                      # Backend form → Eduarth + email
│   ├── grazie-per-aver-compilato-il-form.html
│   └── assets/                         # Logo email, statici
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx                     # Composizione sezioni
│   │   ├── config/
│   │   │   ├── openday-config.json     # ★ CONFIG OPERATIVA PRINCIPALE
│   │   │   └── landing-config.ts       # Helper Open Day / Orientamento
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # ★ Hero + form
│   │   │   ├── Header.tsx / Footer.tsx
│   │   │   ├── TextBlock.tsx
│   │   │   ├── CoppiaCreativaBlock.tsx
│   │   │   ├── CourseBlock.tsx
│   │   │   ├── CarouselBlock.tsx
│   │   │   ├── PlusBlock.tsx
│   │   │   ├── TestimonialBlock.tsx
│   │   │   ├── CTAButton.tsx
│   │   │   ├── EyeIcon.tsx             # Wrapper → ControllerIcon
│   │   │   └── ControllerIcon.tsx      # Icona controller SVG
│   │   └── utils/
│   │       ├── validation.ts           # Validazione campi form
│   │       └── preload.ts              # Prefetch thank-you + tracking form
│   ├── assets/                         # Immagini, video, font
│   └── imports/svg-ffe0txzxzn.ts       # Path SVG (solo geometrie)
└── Handoff/
    └── HANDOFF.md                      # Questo documento
```

### Sezioni pagina (`App.tsx`)

1. `Header` – CTA scroll al form  
2. `HeroSection` – copy + form (`#form-section`)  
3. `TextBlock`  
4. `CoppiaCreativaBlock`  
5. `CourseBlock`  
6. `CarouselBlock`  
7. `PlusBlock`  
8. `TestimonialBlock`  
9. `Footer` – contatti da config  

I CTA “Prenota / Scopri” chiamano `scrollToForm()` verso `#form-section`.

---

## 5. Configurazione operativa (`openday-config.json`)

**File:** `src/app/config/openday-config.json`  
È la **sorgente unica** per sedi, date, flag Orientamento, course/origin API e footer.  
In build viene copiato in `dist/config/openday-config.json` (plugin `copy-openday-config` in `vite.config.ts`) così `submit.php` lo legge anche in produzione.

### Schema essenziale

```json
{
  "requestDescription": "Richiesta da Landing",
  "is_orientamento": false,
  "course": ["game design"],
  "origin": ["website", "landing", "openday"],
  "campuses": [
    {
      "id": "milano",
      "label": "Milano",
      "apiValue": "Milano",
      "address": "Via Console Flaminio 19",
      "is_orientamento": false,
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
      {
        "title": "Accademia IUAD Napoli",
        "phone": "+39 081 554 0383",
        "email": "info@iuad.it"
      }
    ]
  }
}
```

### Campi chiave

| Campo | Dove | Significato |
|-------|------|-------------|
| `is_orientamento` | root | Orientamento **globale** (tutte le sedi) |
| `campuses[].is_orientamento` | sede | Orientamento **solo quella sede** |
| `campuses[].apiValue` | sede | Valore inviato ad Eduarth come `location` |
| `sessions[].apiDateTime` | sessione | Formato `YYYY-MM-DD HH:mm` |
| `sessions[].label` | sessione | Opzionale, stampato dopo la data (es. `"In sede"`, `"(inglese)"`) |
| `course` | root | Array corso API |
| `origin` | root | Tag origine lead; in Orientamento `openday` → `orientamento` |
| `footer.contacts` | root | Testo footer |

### Regola sede attiva

Una sede compare in hero/form se:

- ha `id`, `label`, `apiValue`, **e**
- `is_orientamento` globale **oppure** `campus.is_orientamento` **oppure** ha almeno una `session`

### Helper TypeScript

**File:** `src/app/config/landing-config.ts`

- `IS_ORIENTAMENTO_GLOBAL` / `IS_ORIENTAMENTO`
- `isCampusOrientamento(campus)` → `globale || campus.is_orientamento`
- `campusNeedsDateField(campus)` → Open Day con sessioni
- `HIDE_DATE_FIELD` → `true` solo se Orientamento globale
- `DATE_TO_DEFINE` → `"Da definire"`
- `getApiOrigin(forOrientamento)`

---

## 6. Logica Open Day / Orientamento (dettaglio)

### A) Open Day puro

- Globale `false`, sedi con `sessions`
- Titolo form: **Registrati**
- Hero: sede + indirizzo + date (con eventuale `label` sessione)
- Form: campo Data abilitato
- Payload: `open_day_date` = datetime scelto, `origin` con `openday`

### B) Orientamento generico

- Globale `true`
- Titolo form: **Prenota**
- Hero intro orientamento + frase “Compila il form e prenota…”
- Hero: sedi + indirizzi, **senza date**
- Form: campo Data **nascosto**
- Payload: `open_day_date` = `"Da definire"`, `origin` con `orientamento`

### C) Misto (sede per sede)

- Globale `false`, alcune sedi `is_orientamento: true` (di solito `sessions: []`)
- Titolo form: **Prenota** se esiste almeno una sede Orientamento
- Hero: date solo sulle sedi Open Day
- Form: campo Data **sempre montato** (niente mount/unmount al cambio sede)
  - sede Open Day → select abilitato con sessioni
  - sede Orientamento → select disabilitato, valore `"Da definire"`
  - nessuna sede → disabilitato (“Seleziona prima la sede”)
- Email / thank-you / origin dipendono dalla **sede selezionata**

---

## 7. Flusso form end-to-end

```
Utente compila HeroSection
        ↓
Validazione frontend (validation.ts)
        ↓
POST JSON → submit.php  (proxy Vite in dev → :8888)
        ↓
Validazione PHP + whitelist sede/data da openday-config.json
        ↓
POST Eduarth (Bearer token da .env)
        ↓
Email utente + email accademia (PHP mail())
        ↓
JSON { success, redirect: "grazie-per-aver-compilato-il-form.html?sede=...&data=...&tipo=openday|orientamento" }
        ↓
Redirect browser → thank-you page
```

### Payload tipico verso `submit.php`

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

In Orientamento: `"open_day_date": "Da definire"`.

### Payload verso Eduarth (estratto)

- `location`, `first_name`, `last_name`, `email`, `phone_number`
- `course`, `origin`, `how_you_knows`, `open_day_date`
- `request_description`, `lang: "it"`

Endpoint:

- Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

Scelta ambiente: `API_ENVIRONMENT` in `.env` (`staging` | `production`).

---

## 8. Email

Implementate in `public/submit.php` con `mail()` PHP (nessuna credenziale SMTP nel repo: dipende dal mail relay dell’hosting).

Variabili `.env`:

| Variabile | Ruolo |
|-----------|--------|
| `EMAIL_FROM` | Mittente |
| `EMAIL_FROM_NAME` | Nome mittente |
| `EMAIL_TO_ACADEMY` | Destinatario interno |

Due messaggi:

1. Conferma utente  
2. Notifica accademia  

Subject/testo/tipo richiesta/data si adattano a Open Day vs Orientamento.

---

## 9. Thank-you page

**File:** `public/grazie-per-aver-compilato-il-form.html`

Query string da `submit.php`:

- `sede` – label sede  
- `data` – data formattata oppure `"Da definire"`  
- `tipo` – `openday` | `orientamento`  

La pagina aggiorna title, copy, “Tipo richiesta”, label data e tracking:

- Meta Pixel `Lead`
- `dataLayer` → `thankyou_openday` / `thankyou_orientation`

Riferimenti al vecchio nome `grazie.html` non devono più essere usati.

---

## 10. Analytics e privacy

In `index.html` e thank-you:

| Tag | Stato |
|-----|--------|
| **GTM** `GTM-WC7LGZ4B` | Attivo (head + noscript body) |
| **Meta Pixel** `200101197259749` | Attivo |
| **gtag / Google Ads** | Commentato |
| **Iubenda** | Commentato |

Tracking form: `src/app/utils/preload.ts` → `fbq` + `dataLayer` (gtag disattivato).

---

## 11. Design / brand notes

Palette attuale (ex terracotta → verde oliva / crema):

| Uso | Hex |
|-----|-----|
| Accent | `#B2AB38` / `#b2ab38` |
| Background | `#FBF6C3` / `#fbf6c3` |
| Testo scuro | `#201f1f` |
| Icona controller – rombo | `#F0E64D` |
| Icona controller – nero | `#030304` |

Font: **Tiempos Headline** (display) + **Sarabun** (body).

Icona decorativa: `EyeIcon` è un alias di `ControllerIcon` (SVG joystick).  
Posizionamento speciale in `CoppiaCreativaBlock`: `bottom-[-40px] md:bottom-[-100px]`.

---

## 12. Ambiente e deploy

### `.env` (root progetto)

Copiare da `.env.example`. Non committare.

```
API_ENVIRONMENT=staging|production
API_TOKEN_STAGING=...
API_TOKEN_PRODUCTION=...
EMAIL_FROM=...
EMAIL_FROM_NAME=...
EMAIL_TO_ACADEMY=...
```

### Build & deploy

1. `npm run build` → output in `dist/`
2. Assicurarsi che in deploy ci siano:
   - asset statici Vite
   - `submit.php` (da `public/`)
   - `grazie-per-aver-compilato-il-form.html`
   - `config/openday-config.json` (copiato dal plugin Vite)
   - `.env` sul server PHP (o variabili equivalenti raggiungibili da `submit.php`)
3. Path pubblico: `/landing/game-design/`

### Dev PHP

Il proxy Vite inoltra `/submit.php` a `http://localhost:8888`.  
Senza `php -S localhost:8888` in `public/`, il form fallisce in locale.

---

## 13. Checklist operativa ricorrente

### Cambiare date / sedi Open Day

1. Modifica `src/app/config/openday-config.json`
2. Verifica `apiDateTime` e eventuale `label` sessione
3. Rebuild / redeploy (il JSON è anche letto a runtime da PHP in `dist/config/`)

### Passare a Orientamento globale

```json
"is_orientamento": true
```

### Una sola sede in Orientamento (misto)

```json
"is_orientamento": false,
"campuses": [
  { "id": "milano", "is_orientamento": false, "sessions": [ ... ] },
  { "id": "napoli", "is_orientamento": true, "sessions": [] }
]
```

### Aggiornare copy hero / sezioni

- Intro hero e form: `HeroSection.tsx`
- Altri blocchi: componenti omonimi in `src/app/components/`
- SEO / title: `index.html`

### Aggiornare tracking

- Tag head/body: `index.html` e thank-you HTML
- Eventi form: `preload.ts`

---

## 14. Problemi noti / attenzioni

1. **Email**: niente SMTP nel codice; se in locale `mail()` non invia, è normale. In produzione dipende dall’hosting.
2. **Meta OG/canonical** in `index.html` possono ancora puntare a URL vecchi (`design-della-comunicazione`): allinearli al path Game Design se non già fatto in deploy.
3. **`EyeIcon`**: nome legacy; renderizza il controller.
4. **Config dual path PHP**: in prod legge `config/openday-config.json` accanto a `submit.php`; in dev risale a `src/app/config/`.
5. Non hardcodare Open Day solo nel frontend: il backend deve sempre riflettere lo stesso stato sede/globale.

---

## 15. Test minimi prima di un rilascio

- [ ] Caso A: submit Open Day con data reale → lead Eduarth + email + thank-you `tipo=openday`
- [ ] Caso B: globale true → Data nascosta, payload `"Da definire"`, `origin` con `orientamento`
- [ ] Caso C: cambio sede → Data non “salta”; su sede Orientamento resta disabilitata
- [ ] Footer contatti corretti
- [ ] Build `npm run build` senza errori; `dist/config/openday-config.json` presente
- [ ] GTM + Meta Pixel presenti; Iubenda/gtag restano commentati se così deciso

---

## 16. Contatti / riferimenti interni

- CRM lead: **Eduarth**
- Accademia: IUAD / Accademia di Moda e Design
- Landing sorelle (stessa logica Open Day / Orientamento): es. Master Jackal e altre landing `landing_openday/*`

Per dubbi su token API o destinatari email, verificare il `.env` di produzione sul server e il team marketing/IT IUAD.

---

*Ultimo aggiornamento handoff: dicembre 2026 – landing Game Design con logica Open Day / Orientamento globale + per sede.*
