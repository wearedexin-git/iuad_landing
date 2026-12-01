# 03 – Configurazione

## A) `src/app/config/openday-config.json`

File **condiviso** tra frontend React e backend PHP.

### Campi root

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| `is_orientamento` | `boolean` | Orientamento **globale** (tutte le sedi) |
| `requestDescription` | `string` | Descrizione richiesta inviata a Eduarth |
| `course` | `string[]` | Corso/i API Eduarth |
| `origin` | `string[]` | Origine lead (es. `website`, `landing`, `openday`) |
| `campuses` | `array` | Sedi + sessioni |
| `footer.contacts` | `array` | Contatti footer |

### Campi sede (`campuses[]`)

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| `id` | `string` | Id interno (es. `milano`) |
| `label` | `string` | Label UI |
| `apiValue` | `string` | Valore `location` per Eduarth |
| `address` | `string` | Indirizzo mostrato in hero / email |
| `is_orientamento` | `boolean` | Orientamento **solo su questa sede** |
| `sessions` | `array` | Date Open Day |
| `sessions[].id` | `string` | Id sessione |
| `sessions[].apiDateTime` | `string` | Formato `YYYY-MM-DD HH:mm` |

### Esempi pratici

**Open Day puro**

```json
"is_orientamento": false,
"campuses": [
  { "id": "milano", "is_orientamento": false, "sessions": [{ "apiDateTime": "2026-09-30 10:00" }] },
  { "id": "napoli", "is_orientamento": false, "sessions": [{ "apiDateTime": "2026-09-24 10:00" }] }
]
```

**Orientamento globale**

```json
"is_orientamento": true
```

(le `sessions` possono restare, ma in UI le date in hero non si mostrano e il form nasconde la Data)

**Orientamento solo Napoli**

```json
"is_orientamento": false,
"campuses": [
  { "id": "milano", "is_orientamento": false, "sessions": [{ "...": "..." }] },
  { "id": "napoli", "is_orientamento": true, "sessions": [] }
]
```

## B) `.env`

Da `.env.example`:

| Variabile | Uso |
|-----------|-----|
| `API_ENVIRONMENT` | `staging` \| `production` |
| `API_TOKEN_STAGING` | Bearer token Eduarth staging |
| `API_TOKEN_PRODUCTION` | Bearer token Eduarth production |
| `EMAIL_FROM` | Mittente |
| `EMAIL_FROM_NAME` | Nome mittente |
| `EMAIL_TO_ACADEMY` | Destinatario/i admin (anche multipli separati da virgola) |

### Endpoint Eduarth

- Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

## C) Cosa NON sta nel config

- Testi lunghi di marketing (sono nei componenti React)
- Token API (solo `.env`)
- GTM / Meta Pixel (in `index.html` e thank-you HTML)
