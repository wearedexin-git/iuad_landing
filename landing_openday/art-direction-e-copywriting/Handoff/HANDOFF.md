# Handoff – Landing Open Day / Orientamento  
## Art Direction & Copywriting (IUAD)

Documento di passaggio consegne per sviluppatori.  
Stack: **React 18 + Vite 6 + Tailwind 4** (frontend) · **PHP** (submit form, email, API Eduarth).

---

## 1. Cos’è questa landing

Landing promozionale per il **Biennio specialistico in Art Direction & Copywriting** (IUAD Accademia di Moda e Design).

Due modalità operative, controllate da config:

| Modalità | Flag | Comportamento |
|----------|------|----------------|
| **Open Day** | `is_orientamento: false` | Prenotazione a una data Open Day configurata |
| **Orientamento** | `is_orientamento: true` | Prenotazione orientamento personalizzato (niente date) |

URL di produzione tipico (verificare `vite.config.ts` → `base`):

```text
https://www.accademiamoda.it/landing/art-direction-e-copywriting-b/
```

---

## 2. Struttura del progetto (file principali)

```text
art-direction-e-copywriting/
├── index.html                 # Shell HTML, SEO meta, Meta Pixel, GTM
├── package.json               # Script: dev / build / preview
├── vite.config.ts             # base path produzione, proxy PHP, copy config
├── .env.example               # Template token API + email (copiare in .env)
├── .env                       # SEGRETO – non in git
│
├── public/                    # Copiato così com’è in dist/ al build
│   ├── submit.php             # Backend form → API Eduarth + email
│   ├── grazie-per-aver-compilato-il-form.html  # Thank-you page
│   ├── favicon.ico
│   └── assets/
│       ├── logo_iuad_black.png
│       ├── IUAD_Bando-TOP-10-2026.pdf
│       └── video/
│
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx            # Ordine sezioni pagina
│   │   ├── config/
│   │   │   ├── openday-config.json          # ★ CONFIG OPERATIVA
│   │   │   └── openday-config.example.json  # Template
│   │   ├── components/        # Blocchi UI (vedi §4)
│   │   ├── hooks/
│   │   └── utils/
│   │       ├── validation.ts  # Validazione campi form
│   │       └── preload.ts     # Prefetch thank-you + tracking eventi
│   └── assets/                # Font, immagini importate da JS
│
└── Handoff/
    └── HANDOFF.md             # Questo documento
```

### Cosa finisce in `dist/` dopo `npm run build`

- Output Vite (HTML, JS hashed, CSS, immagini importate)
- Contenuto di `public/` (incluso `submit.php`, thank-you, PDF, logo)
- `dist/config/openday-config.json` (copiato dal plugin Vite `copy-openday-config`)

---

## 3. Configurazione operativa

### 3.1 `openday-config.json` (frontend + backend)

**Path:** `src/app/config/openday-config.json`  
**In produzione:** anche `dist/config/openday-config.json` (generato in build).

Questo file è la **fonte di verità** per sedi, date, footer, metadati API.

```json
{
  "requestDescription": "Richiesta da Landing",
  "course": ["art direction & copywriting"],
  "is_orientamento": true,
  "origin": ["website", "landing", "openday"],
  "campuses": [
    {
      "id": "napoli",
      "label": "Napoli",
      "apiValue": "Napoli",
      "address": "Corso A. Lucci 104",
      "sessions": [
        { "id": "napoli-1", "apiDateTime": "2026-09-15 10:30" }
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

| Campo | Uso |
|-------|-----|
| `requestDescription` | Campo `request_description` inviato all’API Eduarth |
| `course` | Array corsi nel payload API |
| `is_orientamento` | Attiva modalità Orientamento (UI + validazione + origin + email) |
| `origin` | Array origin API; se orientamento, `openday` → `orientamento` |
| `campuses[].apiValue` | Valore `location` inviato all’API (whitelist lato PHP) |
| `campuses[].sessions[].apiDateTime` | Formato `YYYY-MM-DD HH:mm` → campo `open_day_date` |
| `footer.contacts` | Contatti nel Footer |

**Operazioni frequenti:**

- Aggiornare date Open Day → modificare `sessions` / `apiDateTime`
- Aggiungere sede → nuova voce in `campuses` (con `id`, `label`, `apiValue`, `address`, `sessions`)
- Passare a Orientamento → `"is_orientamento": true`
- Tornare a Open Day → `"is_orientamento": false` e verificare che le `sessions` siano valorizzate

> Dopo ogni modifica al JSON: **rebuild** e rideploy di `dist/` (il frontend importa il JSON a compile-time; il PHP in prod legge la copia in `dist/config/`).

### 3.2 `.env` (solo PHP / API / email)

**Path:** root progetto (accanto a `package.json`), **non** dentro `public/`.  
`submit.php` lo carica da `__DIR__ . '/../.env'`.

```env
API_ENVIRONMENT=staging          # staging | production
API_TOKEN_STAGING=...
API_TOKEN_PRODUCTION=...
EMAIL_FROM=contact@accademiamoda.it
EMAIL_FROM_NAME=Accademia IUAD
EMAIL_TO_ACADEMY=...
```

| `API_ENVIRONMENT` | Endpoint API |
|-------------------|--------------|
| `staging` | `https://staging-eduarth.accademiamoda.it/api/leads/steps/create` |
| `production` | `https://eduarth.accademiamoda.it/api/leads/steps/create` |

In deploy: il `.env` deve stare **un livello sopra** la cartella dove vive `submit.php` (stessa relazione root ↔ `public/` / `dist/`).

### 3.3 Path di produzione (`vite.config.ts`)

```ts
base: command === 'build' ? '/landing/art-direction-e-copywriting-b/' : '/',
```

Se cambia la cartella sul server, aggiornare:

1. `vite.config.ts` → `base`
2. Eventuale proxy in `server.proxy` (dev)
3. URL assoluto logo nelle email in `public/submit.php` (`$logoBase64`)
4. Meta canonical / OG in `index.html` (oggi possono ancora puntare a path senza `-b`)

---

## 4. Architettura UI – ordine sezioni

Definito in `src/app/App.tsx`:

1. `Header` – nav + CTA “Prenota”
2. `HeroSection` – copy + form iscrizione (`#form-section`)
3. `TextBlock`
4. `CoppiaCreativaBlock`
5. `CourseBlock`
6. `AgevolazioniBlock` – borse / “Scarica bando” PDF
7. `CarouselBlock` – esperienze studenti
8. `PlusBlock` – sezione scroll-lock animata (bg colorato)
9. `TestimonialBlock` – testimonial (bg bianco)
10. `Footer` – contatti da config

I CTA “Prenota ora” chiamano `scrollToForm` → scroll smooth a `#form-section`.

### Palette / tipografia

- Sfondo pagina / sezioni colorate: `#f4dbcc`
- Accent / titoli / bottoni: `#d06321`
- Testo scuro: `#201f1f`
- Font display: **Tiempos Headline** (`font-tiempos`)
- Font body: **Sarabun** (`font-sarabun`)

---

## 5. Modalità Orientamento vs Open Day

Implementata in `HeroSection.tsx` (UI) e `submit.php` (backend).

### Frontend (`is_orientamento === true`)

| Elemento | Open Day | Orientamento |
|----------|----------|--------------|
| Intro hero | Biennio specialistico / studenti / professionisti | Biennio scolastico / team di orientamento |
| Extra copy | — | “Compila il form e prenota il tuo orientamento personalizzato” |
| Sedi | Nome + indirizzo + **date** | Nome + indirizzo (**senza date**) |
| Titolo form | Registrati | Prenota |
| Campo data | Obbligatorio | Nascosto / non inviato |
| Select sede | Se più campus (+ data) | Solo sede se più campus |

### Backend

- `open_day_date` **non** obbligatorio e **non** inviato all’API in orientamento
- In `origin`, valore `openday` sostituito con `orientamento`
- Email e thank-you adattano testi / nascondono la riga data
- Redirect: `grazie-per-aver-compilato-il-form.html?sede=...&tipo=orientamento`

---

## 6. Flusso form (end-to-end)

```text
[HeroSection]  POST JSON  →  submit.php
                                │
                                ├─ valida campi + whitelist sede/data da openday-config.json
                                ├─ POST Bearer → API Eduarth (staging/prod)
                                ├─ email conferma utente (mail())
                                ├─ email notifica accademia (mail())
                                └─ JSON { success, redirect: "grazie-per-aver-compilato-il-form.html?..." }
                                         │
                                         ▼
                    [grazie-per-aver-compilato-il-form.html]
                    mostra sede/data, Meta Lead, dataLayer thankyou
```

### Payload tipico dal browser

```json
{
  "first_name": "...",
  "last_name": "...",
  "email": "...",
  "phone_number": "...",
  "how_you_knows": "6",
  "location": "Napoli",
  "open_day_date": "2026-09-15 10:30"
}
```

`open_day_date` omesso in modalità orientamento.

### Validazione

- Client: `src/app/utils/validation.ts`
- Server: whitelist `location` / `open_day_date` contro il JSON config (anti-manipolazione)

---

## 7. Thank-you page

**File:** `public/grazie-per-aver-compilato-il-form.html`  
**Non** è React: HTML statico servito da `public/`.

Query string da `submit.php`:

- `sede` – label sede
- `data` – data formattata (assente in orientamento)
- `tipo` – `openday` | `orientamento`

Su `tipo=orientamento` la pagina adatta titolo/testi e nasconde la riga data.

---

## 8. Analytics & tracking

### Attivi (in `index.html` + thank-you)

| Tool | ID / note |
|------|-----------|
| **Meta Pixel** | `200101197259749` |
| **GTM** | `GTM-WC7LGZ4B` |

### Disattivati (commentati in HTML)

- Iubenda (CMP)
- Vecchio GTM `GTM-TG4VGWW`
- Google Ads / gtag diretto `AW-1001604186`

### Eventi custom

- Form: `src/app/utils/preload.ts` → `trackFormEvent` (Meta `fbq` + `dataLayer`)
- Thank-you: `fbq('Lead')` + `dataLayer.push({ event: 'thankyou_open_day', ... })`

Eventuali conversioni Google Ads vanno configurate **dentro** il container GTM `GTM-WC7LGZ4B`.

> Su produzione possono apparire script sito-padre (`oil.min.js`, `inject_main.js`): non fanno parte di questo repo.

---

## 9. Setup sviluppo locale

### Prerequisiti

- Node.js (npm)
- PHP CLI (per il form)

### Passi

```bash
# 1. Dipendenze
npm install

# 2. Env
cp .env.example .env
# Compilare API_TOKEN_STAGING / API_ENVIRONMENT=staging

# 3. Frontend (terminale 1)
npm run dev

# 4. PHP (terminale 2) – dalla cartella public/
cd public
php -S localhost:8888
```

Vite proxya `/submit.php` → `http://localhost:8888` (`vite.config.ts`).

Senza PHP in ascolto: errore proxy `ECONNREFUSED` e submit fallito.

### Build produzione

```bash
npm run build
# Output in dist/
```

Deploy: caricare **tutto** il contenuto di `dist/` nella cartella web corrispondente al `base`, più `.env` nella posizione attesa da `submit.php`.

---

## 10. Asset da conoscere

| Asset | Path | Uso |
|-------|------|-----|
| Logo IUAD (nero) | `public/assets/logo_iuad_black.png` | Thank-you + email (URL assoluto in PHP) |
| Bando Top 10 | `public/assets/IUAD_Bando-TOP-10-2026.pdf` | Download da `AgevolazioniBlock` |
| Video corso | `public/assets/video/` | `CourseBlock` |
| Immagini carousel | `src/assets/carousel_image_*.jpg` | `CarouselBlock` |
| Font | `src/assets/fonts/` | Tiempos / Sarabun |

---

## 11. Checklist operazioni frequenti

### Cambiare date / sedi Open Day

1. Edit `src/app/config/openday-config.json`
2. `npm run build`
3. Deploy `dist/` (incluso `config/openday-config.json`)

### Attivare Orientamento

1. `"is_orientamento": true` nel JSON
2. Rebuild + deploy
3. Verificare hero, form senza date, thank-you, email, payload API (`origin` con `orientamento`)

### Aggiornare bando PDF

1. Sostituire `public/assets/IUAD_Bando-TOP-10-2026.pdf`  
   (o aggiornare `bandoHref` in `AgevolazioniBlock.tsx` se cambia il nome file)
2. Rebuild / deploy

### Cambiare recipient email interni

1. `EMAIL_TO_ACADEMY` nel `.env` sul server
2. Nessun rebuild necessario (letto a runtime da PHP)

### Token API / ambiente

1. `.env` → `API_ENVIRONMENT` + token corrispondente
2. Test submit e verifica lead su Eduarth staging/prod

---

## 12. Problemi noti / attenzioni

1. **Path `base` vs meta SEO** – `vite.config.ts` usa `...-copywriting-b/`; canonical/OG in `index.html` possono ancora puntare al path senza `-b`. Allineare se si pubblica su un solo URL.
2. **`.env` in deploy** – senza `.env` (o con token vuoto) `submit.php` risponde 500 “Configurazione server non valida”.
3. **Email in locale** – `mail()` spesso non consegna senza MTA; il lead API può comunque funzionare.
4. **Config dual-path PHP** – in prod legge `config/openday-config.json` accanto a `submit.php`; in dev legge `../src/app/config/`. Se si deploya solo parte dei file, il PHP può usare un JSON obsoleto o fallire.
5. **502 su asset hashed** – di solito deploy incompleto o proxy hosting, non bug React. Verificare che tutti i file in `dist/assets/` siano online.

---

## 13. Mappa rapida “dove metto mano”

| Obiettivo | File |
|-----------|------|
| Ordine / composizione pagina | `src/app/App.tsx` |
| Form + testi hero + logica orientamento UI | `src/app/components/HeroSection.tsx` |
| Sedi, date, flag orientamento, footer | `src/app/config/openday-config.json` |
| Submit, API, email, redirect | `public/submit.php` |
| Thank-you | `public/grazie-per-aver-compilato-il-form.html` |
| Agevolazioni / PDF | `src/app/components/AgevolazioniBlock.tsx` |
| Tracking form | `src/app/utils/preload.ts` |
| Pixel / GTM | `index.html` (+ thank-you) |
| Path deploy | `vite.config.ts` (`base`) |
| Token / email server | `.env` |

---

## 14. Contatti / dipendenze esterne

- **API lead:** Eduarth (`staging-eduarth` / `eduarth`.accademiamoda.it)
- **Dominio sito:** accademiamoda.it
- **Email default template:** vedi `.env.example`

Per documentazione storica di ottimizzazioni: `README.md`, `OTTIMIZZAZIONI.md`, `RIEPILOGO_OTTIMIZZAZIONI.md` in root (possono essere parzialmente datati rispetto a questo handoff).

---

*Ultimo aggiornamento handoff: in base allo stato del repo al momento della redazione. In caso di dubbio, verificare sempre i file sorgente elencati sopra.*
