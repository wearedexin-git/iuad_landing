# Handoff – Landing Design della Comunicazione | IUAD

Documento di passaggio di consegne per sviluppatori. Copre architettura, configurazione, flusso form, Open Day / Orientamento, analytics, deploy e checklist operative.

**Path progetto (root di lavoro):**

```
landing_openday/comunicazione/
```

URL produzione prevista:

```
https://www.accademiamoda.it/landing/design-della-comunicazione/
```

---

## 1. Cos’è questa landing

Landing promozionale per il **Corso Triennale di I Livello in Design della Comunicazione** (IUAD).

Permette di:

1. Presentare il corso (hero + sezioni editoriali)
2. Raccogliere lead tramite form (sede, data Open Day oppure orientamento)
3. Inviare il lead all’API **Eduarth**
4. Mandare email di conferma (utente + ufficio)
5. Reindirizzare a una thank-you page con tracking

La stessa logica Open Day / Orientamento è allineata alla landing **Master Jackal** (`landingReact/landing_master_jackal`).

---

## 2. Stack e prerequisiti

| Layer | Tecnologia |
|--------|------------|
| Frontend | React 18 + TypeScript + Vite 6 |
| Styling | Tailwind CSS 4 |
| Backend form | PHP 8+ (`public/submit.php`) |
| API lead | Eduarth (`/api/leads/steps/create`) |
| Analytics | GTM `GTM-WC7LGZ4B` + Meta Pixel `200101197259749` |

**Prerequisiti locali**

- Node.js 18+
- npm
- PHP 8.0+ (solo per testare il submit)

---

## 3. Avvio rapido

```bash
cd landing_openday/comunicazione
npm install
cp .env.example .env   # poi inserire token Eduarth e email
npm run dev            # http://localhost:5173
```

**Test form in locale** (due processi):

1. Vite: `npm run dev` (porta 5173)
2. PHP nella cartella `public/`:

```bash
cd public
php -S localhost:8888
```

Vite fa proxy di `/submit.php` → `http://localhost:8888` (vedi `vite.config.ts`).

**Build produzione**

```bash
npm run build
# output in dist/
# base path: /landing/design-della-comunicazione/
```

Il plugin Vite `copy-openday-config` copia `src/app/config/openday-config.json` in `dist/config/openday-config.json` (necessario a `submit.php` in produzione).

---

## 4. Struttura file principali

```
comunicazione/
├── index.html                          # Shell HTML + GTM + Meta Pixel + SEO
├── vite.config.ts                      # base path, proxy PHP, copy config
├── package.json
├── .env / .env.example                 # token API + email (NON commitare .env)
├── public/
│   ├── submit.php                      # Backend: validazione, Eduarth, email, redirect
│   ├── grazie-per-aver-compilato-il-form.html
│   └── assets/                         # es. logo email
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx                     # Composizione sezioni
│   │   ├── config/
│   │   │   └── openday-config.json     # ★ CONFIG CONDIVISA FE/BE
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # ★ Hero + form + logica Open Day/Orientamento
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx              # Contatti da config
│   │   │   ├── TextBlock.tsx
│   │   │   ├── CoppiaCreativaBlock.tsx
│   │   │   ├── CourseBlock.tsx
│   │   │   ├── CarouselBlock.tsx
│   │   │   ├── PlusBlock.tsx
│   │   │   ├── TestimonialBlock.tsx
│   │   │   └── ...
│   │   └── utils/
│   │       ├── validation.ts           # Validazione campi form
│   │       └── preload.ts              # Prefetch thank-you + tracking eventi
│   ├── assets/                         # immagini, font
│   └── styles/
└── Handoff/
    └── HANDOFF.md                      # questo documento
```

### File da toccare più spesso

| Cosa cambiare | Dove |
|---------------|------|
| Date / sedi / Open Day vs Orientamento | `src/app/config/openday-config.json` |
| Copy hero / form | `src/app/components/HeroSection.tsx` |
| Sezioni sotto l’hero | componenti in `src/app/components/` + `App.tsx` |
| Contatti footer | `openday-config.json` → `footer.contacts` |
| Token API / email | `.env` |
| Analytics | `index.html` + `public/grazie-per-aver-compilato-il-form.html` |
| Email HTML / redirect | `public/submit.php` |
| Thank-you | `public/grazie-per-aver-compilato-il-form.html` |

---

## 5. Configurazione (`openday-config.json`)

**File unico** letto da:

- Frontend (import ES in React)
- Backend PHP (`submit.php`) a runtime
- Thank-you page (fallback fetch di `config/openday-config.json`)

### Schema essenziale

```json
{
  "is_orientamento": false,
  "requestDescription": "Richiesta da Landing",
  "course": ["corso triennale di i livello in design della comunicazione"],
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

| Campo | Livello | Significato |
|--------|---------|-------------|
| `is_orientamento` | root | Orientamento **globale** (tutte le sedi) |
| `is_orientamento` | `campuses[]` | Orientamento **solo su quella sede** |
| `origin` | root | Array inviato a Eduarth; se Orientamento, `openday` → `orientamento` |
| `course` | root | Corso nel payload API |
| `apiValue` | sede | Valore `location` inviato all’API (non cambiare senza allineo Eduarth) |
| `sessions[].apiDateTime` | sessione | Formato `YYYY-MM-DD HH:mm` |
| `sessions[].label` | sessione | Opzionale; stampato dopo la data, es. `(In sede)` / `(online)` |

### Helper di business

Una sede è in **Orientamento** se:

```
globale === true  OR  campus.is_orientamento === true
```

Convenzioni tipiche:

- Sede Orientamento → spesso `sessions: []`
- Sede Open Day → una o più `sessions` con `apiDateTime`

---

## 6. Logica Open Day / Orientamento (3 casi)

Implementata in `HeroSection.tsx` (FE) e `submit.php` (BE). Devono restare allineate.

### A) Open Day puro

- Globale `false`, tutte le sedi `is_orientamento: false` con sessioni
- Titolo form: **Registrati**
- Hero: label + indirizzo + date
- Campo Data visibile e abilitato
- Submit: data reale selezionata
- API `origin`: resta `openday`
- Email / thank-you: modalità Open Day

### B) Orientamento generico (globale)

- Globale `true`
- Titolo form: **Prenota**
- Hero intro orientamento + frase “Compila il form e prenota…”
- Sedi: label + indirizzo, **senza date**
- Campo Data **nascosto**
- Submit: `open_day_date = "Da definire"`
- API `origin`: `openday` → `orientamento`
- Email / thank-you: modalità Orientamento

### C) Orientamento su singola sede (misto)

- Globale `false`, solo alcune sedi con `is_orientamento: true`
- Titolo form: **Prenota** (se esiste almeno una sede Orientamento)
- Hero: tutte le sedi; date solo sulle sedi Open Day
- Campo Data **sempre montato** (niente mount/unmount al cambio sede):
  - Open Day → abilitato con sessioni
  - Orientamento → disabilitato, valore `Da definire`
  - Nessuna sede → disabilitato (“Seleziona prima la sede”)
- Lead / email / thank-you dipendono dalla **sede selezionata**

### Helper FE (riferimento)

```ts
isCampusOrientamento(campus) = global || campus.is_orientamento
campusNeedsDateField(campus) = !isCampusOrientamento(campus) && sessions.length > 0
hideDateField = global === true   // solo caso B nasconde la Data
```

---

## 7. Flusso form end-to-end

```
Utente compila HeroSection
        ↓
Validazione FE (validation.ts + regole sede/data)
        ↓
POST JSON → submit.php
        ↓
Validazione BE (sede, data, orientamento)
        ↓
POST Eduarth (Bearer token da .env)
        ↓
Email utente + email ufficio
        ↓
JSON { success, redirect: "grazie-per-aver-compilato-il-form.html?sede=...&data=...&tipo=openday|orientamento" }
        ↓
Redirect browser → thank-you (+ tracking Lead / dataLayer)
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

### Variabili `.env`

| Chiave | Uso |
|--------|-----|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer Eduarth staging |
| `API_TOKEN_PRODUCTION` | Bearer Eduarth production |
| `EMAIL_FROM` / `EMAIL_FROM_NAME` | Mittente |
| `EMAIL_TO_ACADEMY` | Destinatario notifica interna |

Endpoint Eduarth:

- Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

---

## 8. Thank-you page

File: `public/grazie-per-aver-compilato-il-form.html`

Query string da `submit.php`:

- `sede` – label sede
- `data` – data formattata IT oppure `Da definire`
- `tipo` – `openday` \| `orientamento`

Comportamento:

1. Se `tipo` presente → applica modalità corrispondente
2. Altrimenti fetch di `config/openday-config.json` (fallback sul flag globale)
3. Adatta title, “Tipo richiesta”, label data, eventi:
   - `thankyou_openday`
   - `thankyou_orientation`
4. Meta Pixel `Lead` + push su `dataLayer`

---

## 9. Analytics e privacy

Presenti in `index.html` e nella thank-you:

| Tool | Stato | ID |
|------|--------|-----|
| GTM | **Attivo** | `GTM-WC7LGZ4B` |
| Meta Pixel | **Attivo** | `200101197259749` |
| Iubenda | Commentato / disattivato | — |
| GTM precedente | Commentato | `GTM-TG4VGWW` |
| Google Ads gtag | Commentato | `AW-1001604186` |

Eventi form FE (`src/app/utils/preload.ts`):

- Meta Pixel `fbq('track', …)`
- `dataLayer.push` per GTM

---

## 10. UI / brand

- Palette principale: `#f4dbcc` (bg), `#d06321` (accent), `#201f1f` (testo scuro)
- Font: **Tiempos Headline** (titoli) + **Sarabun** (corpo)
- Composizione sezioni in `App.tsx` (ordine fisso)
- CTA tipiche: scroll a `#form-section` via `onBookClick`

Questa landing **non** ha blocchi Open Day-only tipo “Cosa faremo” (a differenza di Master Jackal): non c’è reorder di sezioni legato a `is_orientamento` globale.

---

## 11. Deploy

1. Configurare `.env` sul server (token production, email)
2. `npm run build`
3. Pubblicare contenuto di `dist/` sotto  
   `/landing/design-della-comunicazione/`
4. Verificare che siano presenti:
   - `submit.php` (da `public/`, copiato in dist da Vite)
   - `grazie-per-aver-compilato-il-form.html`
   - `config/openday-config.json`
   - assets (logo, immagini)
5. PHP deve poter leggere `.env` (path relativo usato da `submit.php`: `__DIR__ . '/../.env'` in dev; in produzione verificare che il path risolva correttamente rispetto a dove sta `submit.php`)

> Nota: in build, `submit.php` finisce nella root di `dist/`. Controllare che il file `.env` sia raggiungibile dal percorso usato in produzione, oppure adattare `$envFile` in `submit.php` se la struttura hosting è diversa.

---

## 12. Checklist operativa ricorrente

### Cambio date Open Day

1. Modificare `sessions` in `openday-config.json`
2. Rebuild / ridistribuire (il JSON è anche copiato in `dist/config/`)
3. Verificare hero + select Data + email di test

### Passaggio a Orientamento globale

1. `"is_orientamento": true` in root
2. Rebuild
3. Verificare: Data nascosta, copy hero, origin `orientamento`, thank-you `tipo=orientamento`

### Orientamento solo su una sede

1. Globale `false`
2. Su quella sede: `"is_orientamento": true`, di solito `sessions: []`
3. Verificare che la Data resti in layout e si disabiliti solo su quella sede

### Label sessione (es. online / in sede)

```json
{ "id": "milano-2", "apiDateTime": "2026-09-11 16:00", "label": "online" }
```

Output: `11 settembre 2026, ore 16:00 (online)`

---

## 13. Debugging tipico

| Sintomo | Dove guardare |
|---------|----------------|
| Form non invia / JSON invalido | PHP non attivo su `:8888`; proxy Vite; log `submit.php` |
| “Sede non valida” / “Data non valida” | `apiValue` e `apiDateTime` in config vs payload FE |
| Origin sbagliato in Eduarth | Flag globale/sede + blocco origin in `submit.php` |
| Thank-you senza tipo corretto | Query `tipo` nel redirect; fallback config |
| Config aggiornata ma BE vecchio | Rebuild (copia in `dist/config/`) o cache hosting |
| Email non partono | `.env` `EMAIL_*`; log PHP `mail()` |

---

## 14. Cosa non fare

- Non hardcodare date/sedi nei componenti: usare sempre `openday-config.json`
- Non cambiare solo il FE per Orientamento: il BE deve riflettere lo stesso stato
- Non montare/smontare il campo Data in modalità mista (resta sempre nel DOM)
- Non commitare `.env` con token reali
- Non cambiare `apiValue` / formato `apiDateTime` senza coordinarsi con Eduarth
- Non rimuovere il plugin `copy-openday-config` da `vite.config.ts`

---

## 15. Riferimenti correlati

| Documento / progetto | Contenuto |
|----------------------|-----------|
| `README.md` | Quick start e overview (può essere parzialmente datato su nomi thank-you) |
| `OTTIMIZZAZIONI.md` / `RIEPILOGO_OTTIMIZZAZIONI.md` | Note performance |
| Landing Master Jackal | Logica Open Day/Orientamento di riferimento |
| Questo file (`Handoff/HANDOFF.md`) | Documento ufficiale di passaggio |

---

*Ultimo aggiornamento handoff: dicembre 2026 – include logica globale + per sede, thank-you `grazie-per-aver-compilato-il-form.html`, GTM-WC7LGZ4B, Meta Pixel attivo.*
