# Handoff — Landing Master Disegno Tecnico per la Moda 2D/3D

Documento di passaggio di consegne per sviluppatori. Contiene: cos’è la landing, come funziona end-to-end, dove sono i file principali, come si configura (Open Day vs Orientamento), build/deploy e checklist operative.

**Cartella di lavoro del progetto:**  
`landing_openday/master-disegno-2d-3d/`  
(tutti i comandi `npm` e i path relativi sotto si intendono da questa root)

---

## 1. Cos’è

Landing marketing IUAD per il **Master Disegno Tecnico per la Moda 2D/3D**.

Due modalità di prenotazione (stesso codice, switch da config):

| Modalità | Flag | Comportamento |
|----------|------|----------------|
| **Open Day** | `is_orientamento: false` | Hero con date, form con data, `origin` con `openday`, email/thank-you da Open Day |
| **Orientamento** | `is_orientamento: true` | Hero senza date (sede + indirizzo sì), form senza data, titolo “Prenota”, `origin` con `orientamento` |

URL di produzione (base Vite in build):

`https://www.accademiamoda.it/landing/master-disegno-tecnico-2d-3d/`

---

## 2. Stack tecnico

| Layer | Tecnologia |
|-------|------------|
| Frontend | React 18 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Animazioni | Motion |
| Backend form | PHP 8 (`public/submit.php`) |
| CRM / lead | API Eduarth (`/api/leads/steps/create`) |
| Analytics | Meta Pixel (attivo) + GTM `GTM-WC7LGZ4B` |

---

## 3. Mappa file principali

```
master-disegno-2d-3d/
├── index.html                          # Shell HTML, SEO, Meta Pixel, GTM
├── vite.config.ts                      # base path prod, proxy PHP, copia config in dist
├── package.json
├── .env / .env.example                 # Token API + email (NON commitare .env)
├── public/
│   ├── submit.php                      # Validazione, API Eduarth, email, redirect thank-you
│   └── grazie-per-aver-compilato-il-form.html
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx                     # Composizione sezioni + scroll-to-form
│   │   ├── config/
│   │   │   ├── openday-config.json     # ★ CONFIG OPERATIVA (unica sorgente)
│   │   │   └── openday-config.example.json
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # Hero + form iscrizione (logica Open Day / Orientamento)
│   │   │   ├── Header.tsx / Footer.tsx
│   │   │   ├── TextBlock.tsx, CoppiaCreativaBlock.tsx, CourseBlock.tsx, …
│   │   │   └── FashionIcon.tsx         # Icona decorativa (asset SVG)
│   │   └── utils/
│   │       ├── validation.ts           # Validazione campi form
│   │       └── preload.ts              # Prefetch thank-you + tracking eventi form
│   └── assets/                         # Immagini, font, fashion_icon.svg, logo
└── Handoff/
    └── HANDOFF.md                      # Questo documento
```

### Chi fa cosa (frontend)

| File | Ruolo |
|------|--------|
| `App.tsx` | Ordine sezioni; `scrollToForm` verso `#form-section` |
| `HeroSection.tsx` | Titolo corso, copy, sedi/date, **form completo**, submit |
| `Footer.tsx` | Contatti da `openday-config.json` → `footer.contacts` |
| Altri `*Block.tsx` | Contenuti marketing statici (testi/immagini in componente) |

### Chi fa cosa (backend / static)

| File | Ruolo |
|------|--------|
| `submit.php` | Riceve JSON dal form → valida → Eduarth → email → JSON `{ success, redirect }` |
| `grazie-per-aver-compilato-il-form.html` | Thank-you; legge query `sede`, `data`, `orientamento` |
| `index.html` | Meta SEO, Pixel, GTM (Iubenda e vecchio GTM/gtag commentati) |

---

## 4. Configurazione centrale: `openday-config.json`

**Path:** `src/app/config/openday-config.json`  
**Esempio di riferimento:** `src/app/config/openday-config.example.json`

È la **sorgente unica** usata da:

- frontend React (import JSON in `HeroSection` / `Footer`)
- PHP in **dev** (`public/../src/app/config/openday-config.json`)
- PHP in **prod** (`dist/config/openday-config.json`, copiato in build da plugin Vite)

### Campi principali

```json
{
  "requestDescription": "Richiesta da Landing",
  "is_orientamento": false,
  "course": ["disegno tecnico per la moda"],
  "courseMailLabel": "Disegno Tecnico per la Moda 2D/3D",
  "origin": ["website", "landing", "openday"],
  "campuses": [ /* ... */ ],
  "footer": { "contacts": [ /* ... */ ] }
}
```

| Campo | Uso |
|-------|-----|
| `is_orientamento` | `true` = modalità orientamento; `false` = Open Day |
| `course` | Array inviato all’API Eduarth |
| `courseMailLabel` | Nome corso in email e thank-you |
| `origin` | Tag origine lead. Se orientamento, PHP sostituisce `openday` → `orientamento` |
| `requestDescription` | Campo API `request_description` |
| `campuses` | Sedi, indirizzi, sessioni Open Day |
| `footer.contacts` | Blocchi contatti footer |

### Struttura `campuses[]`

```json
{
  "id": "napoli",
  "label": "Napoli",
  "apiValue": "Napoli",
  "address": "Corso A. Lucci 104",
  "mode": "onsite",
  "sessions": [
    {
      "id": "napoli-1",
      "apiDateTime": "2026-09-08 10:00",
      "label": "inglese"
    }
  ]
}
```

| Campo | Note |
|-------|------|
| `apiValue` | Valore inviato come `location` ad Eduarth (es. `Napoli`, `Milano`) |
| `address` | Mostrato in hero e nelle email. Se `"online"` / `mode: "online"` → testo “Online, in inglese” |
| `sessions` | Date Open Day. Formato `YYYY-MM-DD HH:mm` |
| `sessions[].label` | **Opzionale.** Stampato dopo la data: es. `14 luglio 2026, ore 10:00 (inglese)` |

**Regole sedi (Open Day):**

- Solo sedi con `sessions` non vuoto compaiono in hero/form.
- Per nascondere una sede: rimuovila da `campuses` oppure `"sessions": []`.
- Una sola sede + una sola data → nessun select sede/data (valori impliciti).
- Una sola sede + più date → solo select Data.
- Più sedi → select Sede + Data.

**Regole sedi (Orientamento):**

- Tutte le sedi in config sono visibili (anche senza sessioni).
- Hero: nome + indirizzo; **niente date**.
- Form: niente campo data; con più sedi resta il select Sede.

---

## 5. Modalità Orientamento vs Open Day (dettaglio UX)

Quando `is_orientamento: true`:

| Area | Comportamento |
|------|----------------|
| Copy hero intro | “Vieni a scoprire il nostro Master, il **team di orientamento** ti guiderà…” |
| CTA sotto intro | “Compila il form e prenota il tuo orientamento personalizzato” |
| Sedi in hero | Nome + indirizzo (date nascoste) |
| Titolo form | **Prenota** (altrimenti **Registrati**) |
| Campi form | Niente Data / `open_day_date` |
| API `origin` | `openday` → `orientamento` |
| Email | Testi “Orientamento”; niente riga data |
| Thank-you | Query `?sede=…&orientamento=1`; copy e tracking adattati |

Quando `is_orientamento: false`: comportamento Open Day classico (date, Registrati, `open_day_date` obbligatorio).

---

## 6. Flusso form (end-to-end)

```
Utente compila HeroSection
        │
        ▼
POST JSON → submit.php  (via BASE_URL + "submit.php")
        │
        ├─ Validazione campi (+ whitelist sede/data da config)
        ├─ Payload → Eduarth API (Bearer token da .env)
        ├─ Email conferma utente
        ├─ Email notifica accademia
        └─ JSON { success, redirect: "grazie-per-aver-compilato-il-form.html?..." }
        │
        ▼
Redirect browser → thank-you page
        │
        ├─ Meta Pixel Lead
        └─ dataLayer event (thankyou_open_day | thankyou_orientamento)
```

### Payload tipico dal frontend

```json
{
  "first_name": "...",
  "last_name": "...",
  "email": "...",
  "phone_number": "...",
  "how_you_knows": "6",
  "location": "Napoli",
  "open_day_date": "2026-09-08 10:00"
}
```

In orientamento **`open_day_date` non viene inviato**.

### Query thank-you

| Modalità | Esempio |
|----------|---------|
| Open Day | `grazie-per-aver-compilato-il-form.html?sede=Napoli&data=8+settembre+2026%2C+ore+10%3A00` |
| Orientamento | `grazie-per-aver-compilato-il-form.html?sede=Napoli&orientamento=1` |

---

## 7. Ambiente e sviluppo locale

### Prerequisiti

- Node.js 18+
- PHP 8.0+
- npm (o pnpm)

### Setup

```bash
cd landing_openday/master-disegno-2d-3d
npm install
cp .env.example .env
# Compila .env con token Eduarth e email
```

### Due terminali (obbligatori per testare il form)

**Terminale 1 — PHP:**

```bash
cd public
php -S localhost:8888
```

**Terminale 2 — Vite:**

```bash
npm run dev
```

Sito: `http://localhost:5173`  
Vite fa proxy di `/submit.php` → `http://localhost:8888` (vedi `vite.config.ts`).

Se PHP non è avviato: errore proxy / messaggio form sul server PHP.

### Comandi

```bash
npm run dev       # sviluppo
npm run build     # build production → cartella dist/
npm run preview   # preview locale della build
```

---

## 8. Variabili d’ambiente (`.env`)

Da `.env.example`:

| Variabile | Significato |
|-----------|-------------|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer token Eduarth staging |
| `API_TOKEN_PRODUCTION` | Bearer token Eduarth production |
| `EMAIL_FROM` | Mittente email |
| `EMAIL_FROM_NAME` | Nome mittente |
| `EMAIL_TO_ACADEMY` | Destinatario notifica interna |

**Non committare `.env`.**  
Sedi/date **non** vanno nel `.env`: stanno solo in `openday-config.json`.

Endpoint API:

- Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

---

## 9. Build e deploy

### Cosa fa `npm run build`

1. Build React in `dist/` con `base: /landing/master-disegno-tecnico-2d-3d/`
2. Plugin `copy-deploy-assets` copia:
   - `src/app/config/openday-config.json` → `dist/config/openday-config.json`
   - logo IUAD → `dist/assets/images/logo_iuad_black.png`
3. `public/submit.php` e `public/grazie-per-aver-compilato-il-form.html` finiscono in `dist/` (asset public Vite)

### Dopo ogni cambio sedi/date/orientamento

1. Modifica `openday-config.json`
2. `npm run build`
3. Pubblica il contenuto di `dist/` sul server sotto il path `/landing/master-disegno-tecnico-2d-3d/`
4. Assicurati che sul server esistano anche `.env` (o variabili equivalenti) leggibili da `submit.php` e che PHP possa eseguire `submit.php`

### Path config lato PHP

`submit.php` cerca nell’ordine:

1. `__DIR__/config/openday-config.json` (prod / dist)
2. `__DIR__/../src/app/config/openday-config.json` (dev)

---

## 10. Analytics e privacy

Attivi in `index.html` e thank-you:

- **Meta Pixel** id `200101197259749`
- **GTM** id `GTM-WC7LGZ4B` (script head + noscript body)

Commentati / disattivati (lasciati nel codice per eventuale ripristino):

- Iubenda (CS + autoblocking)
- GTM precedente `GTM-TG4VGWW`
- Google tag / Ads `AW-1001604186` (anche conversioni gtag in thank-you e `preload.ts`)

Eventi form (via `preload.ts`): Meta `fbq` + push `dataLayer` (GTM).  
Thank-you: `Lead` Meta + evento `dataLayer` `thankyou_open_day` / `thankyou_orientamento`.

---

## 11. Asset e brand

| Asset | Path |
|-------|------|
| Icona hero | `src/assets/fashion_icon.svg` (usata da `FashionIcon.tsx`) |
| Logo email / thank-you | `src/assets/logo_iuad_black.png` |
| Font | Tiempos Headline + Sarabun (file locali + Google Fonts Sarabun in `index.html`) |
| Palette tipica | Background `#D6E2F0`, accent `#8D9EBD`, testo `#201f1f` |

Documentazione aggiuntiva nel repo: `ASSETS.md`, `ESPORTA-IMMAGINI.md`.

---

## 12. Checklist operativa frequente

### Cambiare date Open Day

1. Modifica `campuses[].sessions` in `openday-config.json`
2. `npm run build` + deploy

### Passare a Orientamento

1. `"is_orientamento": true` in config
2. Verifica copy hero, form “Prenota”, submit senza data
3. Build + deploy
4. Test lead su staging: `origin` deve contenere `orientamento`

### Tornare a Open Day

1. `"is_orientamento": false`
2. Assicurati che le sedi abbiano `sessions` valorizzate
3. Build + deploy

### Aggiungere etichetta dopo la data (es. lingua)

```json
"sessions": [
  { "id": "napoli-1", "apiDateTime": "2026-09-08 10:00", "label": "inglese" }
]
```

### Aggiornare contatti footer

Modifica `footer.contacts` in config → build.

### Aggiornare testi marketing (non config)

Modifica i componenti in `src/app/components/` (`TextBlock`, `CourseBlock`, ecc.).

---

## 13. Checklist test pre-rilascio

- [ ] Form: validazione nome, email, telefono, privacy
- [ ] Open Day: sede/data corrette; email utente + accademia con sede/data
- [ ] Orientamento: niente date in hero/form; thank-you senza data; `orientamento=1` in URL
- [ ] Submit verso **staging** Eduarth con token corretto
- [ ] Redirect thank-you + Meta Pixel Lead
- [ ] Mobile / desktop layout hero + form
- [ ] SEO meta in `index.html` coerenti con corso/date (se aggiornate)

---

## 14. Problemi noti / attenzioni

1. **Due processi in local:** Vite + PHP sulla 8888. Senza PHP il form non funziona.
2. **Base path produzione** fissato in `vite.config.ts`. Se cambia URL di pubblicazione, aggiornare `base` e (se serve) meta canonical/OG in `index.html` (alcuni OG puntano ancora a path legacy `design-moda-business` — verificare allineamento SEO).
3. **Config e build:** cambiare solo il JSON su server senza rebuild può lasciare il frontend desincronizzato; in prod il JSON usato da PHP è quello in `dist/config/`. Preferire sempre rebuild.
4. **README.md** nella root può essere parzialmente datato (es. path `grazie.html`); questo Handoff è la fonte aggiornata per thank-you e orientamento.

---

## 15. Contatti / ownership consigliati

| Area | Dove intervenire |
|------|------------------|
| Sedi, date, Open Day ↔ Orientamento | `src/app/config/openday-config.json` |
| UI form / hero | `src/app/components/HeroSection.tsx` |
| Email e API | `public/submit.php` + `.env` |
| Thank-you | `public/grazie-per-aver-compilato-il-form.html` |
| Tracking | `index.html`, thank-you, `src/app/utils/preload.ts` |
| Deploy path / proxy | `vite.config.ts` |

---

*Ultimo aggiornamento del documento: dicembre 2026 — allineato a modalità `is_orientamento`, thank-you `grazie-per-aver-compilato-il-form.html`, GTM `GTM-WC7LGZ4B`, label opzionale sulle sessioni.*
