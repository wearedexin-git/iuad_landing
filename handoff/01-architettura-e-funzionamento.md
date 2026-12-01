# 01 — Architettura e funzionamento

## Panoramica

La landing è una **SPA React** (Vite) senza React Router: una sola pagina con sezioni anchor. Il form candidatura posta su **PHP** lato server; dopo il successo il browser viene rediretto a una thank-you page PHP/HTML statica.

```
Browser (React)
    │  POST multipart/form-data
    ▼
candidatura.php
    ├── validazione campi + file + (opz.) reCAPTCHA
    ├── salvataggio file in uploads/{token}/
    ├── email admin (link download protetti, no allegati pesanti)
    ├── email conferma utente
    └── lead CRM Eduarth (best-effort)
    │
    ▼
redirect → grazie-per-aver-compilato-il-form.php?sede=...
```

## Struttura directory rilevante

```
landing_content_creation/
├── index.html                 # Shell HTML + GTM + Meta Pixel + reCAPTCHA site key
├── vite.config.ts             # base path produzione + proxy PHP in dev
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx            # Composizione sezioni
│   │   └── components/        # Blocchi UI + Form
│   ├── styles/
│   └── imports/               # Asset / export Figma legacy
├── public/                    # Copiato così com’è in dist/
│   ├── candidatura.php        # Endpoint submit principale
│   ├── download-candidatura.php
│   ├── grazie-per-aver-compilato-il-form.php
│   ├── grazie-per-aver-compilato-il-form.html  # Template email utente
│   ├── submit.php             # Legacy/altro flusso (Open Day) — non usato dal form React attuale
│   ├── uploads/               # Storage candidature (non accessibile via HTTP diretto)
│   ├── assets/files/          # PDF/DOC scaricabili (bando, brief, liberatoria, …)
│   └── recaptcha-config.local.php.example
├── dist/                      # Output build (da pubblicare)
└── handoff/                   # Questa documentazione
```

## Sezioni UI (`App.tsx`)

Ordine attuale:

1. `Header` — logo / brand
2. `HeroSection` — hero + CTA verso `#invia-candidatura`
3. `FirstDescription` — testo introduttivo
4. `PercorsoSelezione` — fasi di selezione (`#percorso-di-selezione`)
5. `RichiestaBorsaStudio` — testo borsa + link bando/brief (`#richiesta-borsa-di-studio`)
6. `CandidaturaForm` — istruzioni + `Form` (`#invia-candidatura`)
7. `PreFooter` — contatti
8. `FormBlock` — blocco aggiuntivo in fondo
9. `AnchorLinks` (solo mobile sticky) — navigazione sezioni

`Scadenze` esiste ma è **commentato** in `App.tsx`.

### Anchor navigation

Definite in `AnchorLinks.tsx`:

| Label | `id` sezione |
|-------|----------------|
| Percorso di selezione | `percorso-di-selezione` |
| Borsa di studio | `richiesta-borsa-di-studio` |
| Invia candidatura | `invia-candidatura` |

## Form candidatura (`Form.tsx`)

### Campi obbligatori

- Nome, cognome, email, telefono, sede (`Napoli` | `Milano`)
- CV, autocertificazione laurea, liberatoria firmata
- Privacy

### Opzionali / Bando

- Link video test + documento idea: **accoppiati**
  - entrambi vuoti → candidatura normale
  - uno solo → errore
  - entrambi → richiesta **Bando** (CRM + oggetto email admin)

### Limiti file

- Max **30MB** per singolo file e totale allegati (allineato a `candidatura.php`)
- Portfolio zip: opzionale

### Submit

1. Validazione client
2. Token reCAPTCHA v3 (best-effort se configurato)
3. `POST` a `{BASE_URL}candidatura.php`
4. Su success → redirect a `{BASE_URL}grazie-per-aver-compilato-il-form.php?sede=...`

## Documenti scaricabili (`public/assets/files/`)

| File | Uso |
|------|-----|
| `Bando-Go-Viral.pdf` | Link “bando” in `RichiestaBorsaStudio` |
| `Brief per prova di ammissione...pdf` | Link “brief” (download) |
| `Liberatoria e Privacy Accademia IUAD.pdf` | Download in `CandidaturaForm` |
| `Modulo di Autocertificazione e Candidatura Master.docx` | Download in `CandidaturaForm` |

Se si **rinomina** un PDF, aggiornare il `*FileName` nel componente React corrispondente.

## Thank-you page

- File attivo: `grazie-per-aver-compilato-il-form.php`
- Riceve `?sede=Milano|Napoli` e la stampa server-side
- Contiene GTM `GTM-WC7LGZ4B`, Meta Pixel + evento `Lead`
- Template HTML gemello usato anche come base per l’email all’utente

## Legacy da non confondere

- `submit.php`: flusso JSON/Open Day, **non** collegato al form React di questa landing
- `README.md` root: descrizione di un’altra landing
- Tag GTM/Ads legacy commentati in `index.html`
