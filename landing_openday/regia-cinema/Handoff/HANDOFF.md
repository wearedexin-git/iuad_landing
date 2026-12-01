# Handoff — Landing Regia per il Cinema e la Pubblicità (IUAD)

Documento di passaggio di consegne per sviluppatori. Copre architettura, configurazione, flusso lead, deploy e punti di attenzione.

---

## 1. Cos’è questa landing

Landing page promozionale per il **Corso Triennale di I Livello in Regia per il Cinema e la Pubblicità** (IUAD).

Permette di:

- presentare il corso (hero, blocchi contenuti, carousel, testimonial)
- prenotare un **Open Day** oppure un **Orientamento** (configurabile)
- inviare il lead a **Eduarth** via API
- inviare email di conferma (utente + accademia)
- redirect a una thank-you page con tracking

**Stack:** React 18 + Vite 6 + Tailwind CSS 4 + PHP (`submit.php`)

**URL di produzione (base path Vite):**  
`/landing/regia-per-il-cinema-e-la-pubblicita/`

---

## 2. Struttura cartelle (file principali)

```
regia-cinema/
├── index.html                          # Shell HTML, SEO, GTM, Meta Pixel
├── package.json
├── vite.config.ts                      # base path, proxy PHP, copia config in dist
├── .env / .env.example                 # token API + email (NON commitare .env)
│
├── public/
│   ├── submit.php                      # Backend: validazione, Eduarth, email, redirect
│   ├── grazie-per-aver-compilato-il-form.html
│   └── assets/                         # logo email, ecc.
│
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx                     # Composizione sezioni
│   │   ├── config/
│   │   │   ├── openday-config.json     # ★ CONFIG OPERATIVA (sedi, date, flag)
│   │   │   └── landing-config.ts       # Helper Open Day / Orientamento
│   │   ├── components/
│   │   │   ├── HeroSection.tsx         # ★ Hero + form iscrizione
│   │   │   ├── Header.tsx / Footer.tsx
│   │   │   ├── TextBlock.tsx
│   │   │   ├── CoppiaCreativaBlock.tsx
│   │   │   ├── CourseBlock.tsx
│   │   │   ├── CarouselBlock.tsx
│   │   │   ├── PlusBlock.tsx
│   │   │   ├── TestimonialBlock.tsx
│   │   │   ├── RegiaIcon.tsx           # Logo dipartimento (SVG)
│   │   │   ├── CTAButton.tsx
│   │   │   └── ...
│   │   └── utils/
│   │       ├── validation.ts           # Validazione campi form
│   │       └── preload.ts              # Prefetch thank-you + tracking eventi
│   ├── imports/
│   │   ├── svg-regia.tsx               # Path SVG logo Regia
│   │   └── svg-ffe0txzxzn.ts           # Path SVG legacy / icone UI
│   ├── assets/                         # immagini, font
│   └── styles/
│
├── dist/                               # Output build (deploy)
└── Handoff/                            # Questo documento
```

### File da toccare più spesso

| Cosa cambiare | Dove |
|---|---|
| Sedi, date, Open Day vs Orientamento | `src/app/config/openday-config.json` |
| Logica form / testi hero | `src/app/components/HeroSection.tsx` |
| Helper flag Orientamento | `src/app/config/landing-config.ts` |
| API / email / redirect | `public/submit.php` |
| Thank-you | `public/grazie-per-aver-compilato-il-form.html` |
| Contatti footer | `openday-config.json` → `footer.contacts` |
| Colori / brand | componenti + classi Tailwind (`#801718`, `#fbdee6`) |
| Analytics | `index.html` + thank-you |
| Path produzione | `vite.config.ts` → `base` |

---

## 3. Avvio in locale

### Frontend

```bash
cd regia-cinema
npm install
npm run dev
```

Vite parte tipicamente su `http://localhost:5173`.

### Backend PHP (necessario per inviare il form)

In un secondo terminale:

```bash
cd public
php -S localhost:8888
```

Il proxy in `vite.config.ts` inoltra `/submit.php` a `localhost:8888`.

### Variabili ambiente

1. Copia `.env.example` → `.env`
2. Compila token Eduarth e email

Campi rilevanti:

| Chiave | Uso |
|---|---|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer token staging |
| `API_TOKEN_PRODUCTION` | Bearer token production |
| `EMAIL_FROM` / `EMAIL_FROM_NAME` | Mittente |
| `EMAIL_TO_ACADEMY` | Destinatario notifica interna |

> Sedi e date **non** stanno nel `.env`: stanno in `openday-config.json`.

---

## 4. Configurazione operativa (`openday-config.json`)

File: `src/app/config/openday-config.json`

È la **sorgente unica** usata da:

- frontend (import ES)
- PHP in dev (`../src/app/config/...`)
- PHP in produzione (`dist/config/openday-config.json`, copiato dal plugin Vite `copy-openday-config`)

### Schema essenziale

```json
{
  "requestDescription": "Richiesta da Landing",
  "is_orientamento": false,
  "course": ["regia per il cinema e la pubblicità"],
  "origin": ["website", "landing", "openday"],
  "campuses": [
    {
      "id": "napoli",
      "label": "Napoli",
      "apiValue": "Napoli",
      "address": "Corso A. Lucci 104",
      "is_orientamento": false,
      "sessions": [
        {
          "id": "napoli-1",
          "apiDateTime": "2027-02-16 10:00",
          "label": "In Sede"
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

| Campo | Significato |
|---|---|
| `is_orientamento` (root) | Orientamento **globale** per tutte le sedi |
| `campuses[].is_orientamento` | Orientamento **solo** su quella sede |
| `campuses[].apiValue` | Valore sede inviato a Eduarth (`location`) |
| `sessions[].apiDateTime` | Data/ora API: formato `YYYY-MM-DD HH:mm` |
| `sessions[].label` | Testo opzionale dopo la data (es. `In Sede`, `(inglese)`) |
| `course` | Array corso per Eduarth |
| `origin` | Array origin Eduarth; in Orientamento `openday` → `orientamento` |
| `footer.contacts` | Recapiti mostrati nel footer |

---

## 5. Logica Open Day / Orientamento

Helper in `src/app/config/landing-config.ts`:

- `isCampusOrientamento(campus)` = globale **OR** `campus.is_orientamento`
- `campusNeedsDateField(campus)` = sede Open Day **con** sessioni
- `HIDE_DATE_FIELD` = true solo se Orientamento **globale**
- `DATE_TO_DEFINE` = `"Da definire"`

### Caso A — Open Day puro

- globale `false`
- tutte le sedi Open Day con `sessions`

Comportamento:

- titolo form: **Registrati**
- hero: sede + indirizzo + date
- campo Data visibile e abilitato
- submit: data reale selezionata
- API `origin`: resta `openday`
- email / thank-you: Open Day

### Caso B — Orientamento globale

- globale `true`

Comportamento:

- titolo form: **Prenota**
- hero intro: testo team di orientamento
- frase: “Compila il form e prenota il tuo orientamento personalizzato”
- sedi: label + indirizzo, **senza date**
- campo Data **nascosto**
- submit: `open_day_date = "Da definire"`
- API `origin`: `openday` → `orientamento`
- email / thank-you: Orientamento

### Caso C — Orientamento su singola sede (misto)

- globale `false`
- alcune sedi `is_orientamento: true` (di solito `sessions: []`)
- altre sedi Open Day con date

Comportamento:

- titolo form: **Prenota** (perché esiste almeno una sede orientamento)
- hero: tutte le sedi; date solo sulle Open Day
- campo Data **sempre montato** (non appare/scompare):
  - Open Day → abilitato con sessioni
  - Orientamento → disabilitato con valore `Da definire`
  - nessuna sede → disabilitato (“Seleziona prima la sede”)
- submit / email / origin dipendono dalla **sede selezionata**

### Backend (allineato al frontend)

In `submit.php`, dopo aver risolto la sede:

```php
$isOrientamento = $isOrientamentoGlobal || !empty($selectedCampus['is_orientamento']);
```

Poi:

- Orientamento → accetta solo `"Da definire"`, sostituisce `openday` in `origin`
- Open Day con sessioni → valida data nella whitelist
- Open Day senza sessioni → accetta `"Da definire"`
- redirect thank-you: `tipo=openday|orientamento` (+ `sede`, `data`)

---

## 6. Flusso form → lead

```
[HeroSection form]
    │  POST JSON
    ▼
[submit.php]
    │  1. legge openday-config.json
    │  2. valida campi + sede + data
    │  3. costruisce payload Eduarth
    │  4. POST API leads/steps/create
    │  5. invia email utente + accademia
    │  6. risponde JSON { success, redirect }
    ▼
[redirect grazie-per-aver-compilato-il-form.html?sede=...&data=...&tipo=...]
```

### Payload tipico verso Eduarth

- `location`
- `first_name`, `last_name`, `email`, `phone_number`
- `how_you_knows` (int)
- `course` (array)
- `origin` (array)
- `open_day_date` (data reale oppure `"Da definire"`)
- `request_description`, `lang`

Endpoint:

- staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

---

## 7. Sezioni della pagina (`App.tsx`)

Ordine:

1. `Header` — CTA scroll al form
2. `HeroSection` — brand, copy, sedi/date, **form**
3. `TextBlock`
4. `CoppiaCreativaBlock`
5. `CourseBlock`
6. `CarouselBlock`
7. `PlusBlock`
8. `TestimonialBlock`
9. `Footer` — contatti da config

Il form è in `#form-section` (hero). I CTA chiamano `scrollToForm`.

### Brand / icona dipartimento

- Path SVG: `src/imports/svg-regia.tsx`
- Componente: `src/app/components/RegiaIcon.tsx`
- Uso: hero (mobile + desktop absolute sotto il form, attualmente **338×338**)

### Palette

| Ruolo | Hex |
|---|---|
| Accent / CTA / titoli | `#801718` |
| Background | `#fbdee6` |
| Testo scuro | `#201f1f` |

---

## 8. Thank-you page

File: `public/grazie-per-aver-compilato-il-form.html`

Query string da `submit.php`:

- `sede`
- `data`
- `tipo` = `openday` \| `orientamento`

Se `tipo` manca, fa fallback leggendo `config/openday-config.json`.

Adatta:

- titolo pagina / H1
- messaggio
- “Tipo richiesta”
- label data
- eventi tracking (`thankyou_openday` / `thankyou_orientation`)
- Meta Pixel Lead + `dataLayer`

---

## 9. Analytics

In `index.html` e thank-you:

- **Attivo:** GTM `GTM-WC7LGZ4B`
- **Attivo:** Meta Pixel `200101197259749`
- **Commentato:** Iubenda
- **Commentato:** vecchio GTM `GTM-TG4VGWW` e gtag diretto `AW-1001604186`

Eventi form (frontend): `src/app/utils/preload.ts` → `trackFormEvent` (fbq + dataLayer).

---

## 10. Build e deploy

```bash
npm run build
```

Output in `dist/`.

Il plugin Vite:

1. genera gli asset statici
2. copia `openday-config.json` in `dist/config/openday-config.json`

### Cosa pubblicare

- contenuto di `dist/`
- `public/submit.php` (finisce in dist se Vite lo copia da public — verificare che `submit.php` sia nella root deployata)
- `.env` sul server (fuori da git) **leggibile da `submit.php`**  
  Path attuale nel PHP: `__DIR__ . '/../.env'` (un livello sopra la cartella di `submit.php`)

### Checklist post-deploy

- [ ] `openday-config.json` aggiornato (sedi/date/flag)
- [ ] `dist/config/openday-config.json` presente
- [ ] `.env` con token corretti e `API_ENVIRONMENT` giusto
- [ ] form invia e restituisce JSON
- [ ] email utente + accademia
- [ ] redirect thank-you con query string
- [ ] GTM / Pixel ok
- [ ] path base `/landing/regia-per-il-cinema-e-la-pubblicita/` coerente con hosting

---

## 11. Operazioni ricorrenti

### Cambiare data Open Day

Modifica `sessions` in `openday-config.json`, rebuild (o aggiorna anche `dist/config/...` se hotfix solo config).

### Passare a Orientamento globale

```json
"is_orientamento": true
```

### Orientamento solo su una sede

```json
"is_orientamento": false,
"campuses": [
  { "id": "milano", "is_orientamento": false, "sessions": [ ... ] },
  { "id": "napoli", "is_orientamento": true, "sessions": [] }
]
```

### Aggiungere una sede

Aggiungi un oggetto in `campuses` con `id`, `label`, `apiValue`, `address`, `is_orientamento`, `sessions`.  
Aggiorna eventualmente `footer.contacts`.

---

## 12. Troubleshooting

| Problema | Cosa controllare |
|---|---|
| Form: “JSON non valido” in dev | PHP server su `:8888` attivo? Proxy Vite? |
| 500 “Token API non configurato” | `.env` presente e path corretto rispetto a `submit.php` |
| Data non valida | `apiDateTime` deve matchare esattamente il valore inviato |
| Config non applicata in prod | Rebuild o file mancante in `dist/config/` |
| Email non partono | `mail()` PHP / relay hosting; log `[IUAD]` |
| Origin sbagliato in Eduarth | flag `is_orientamento` globale/sede e logica in `submit.php` |

---

## 13. Note per chi prende in carico

1. **Non hardcodare** sedi/date nei componenti: usa sempre `openday-config.json`.
2. Frontend e backend devono restare **allineati** sulla logica Orientamento (non gestire solo UI).
3. In modalità mista il campo Data **non** deve montarsi/smontarsi: solo enable/disable.
4. `EyeIcon.tsx` è legacy; l’icona attiva è `RegiaIcon`.
5. Alcuni meta SEO/OG in `index.html` possono ancora avere URL legacy (`design-della-comunicazione`): verificare e aggiornare se necessario in produzione.
6. Esistono documenti storici (`README.md`, `OTTIMIZZAZIONI.md`, ecc.) che possono essere parzialmente datati: questo Handoff è la fonte aggiornata per il passaggio.

---

## 14. Contatti / dipendenze esterne

- **CRM / lead:** Eduarth API
- **Email:** `mail()` PHP con config `.env`
- **Tracking:** GTM + Meta Pixel
- **Hosting path:** sotto `accademiamoda.it/landing/...`

---

*Ultimo aggiornamento handoff: novembre 2026 — landing Regia Cinema / Pubblicità*
