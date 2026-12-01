# 02 — Configurazione

Ci sono **due fonti di configurazione** separate:

1. **`src/app/config/openday-config.json`** — corsi, sedi, footer, meta lead (frontend + PHP)
2. **`.env`** — token API Eduarth, ambiente, email (solo PHP)

---

## 1. `openday-config.json` (principale)

Percorso sorgente: `src/app/config/openday-config.json`  
In build viene copiato in `dist/config/openday-config.json` (plugin Vite `copy-openday-config`).

`submit.php` lo legge da:

- **Prod:** `dist/config/openday-config.json` (accanto a `submit.php`)
- **Dev:** `src/app/config/openday-config.json`

### Campi top-level

| Campo | Tipo | Descrizione |
|---|---|---|
| `requestDescription` | string | Descrizione richiesta inviata a Eduarth (es. `"Richiesta da Landing - Best80"`) |
| `is_orientamento` | boolean | Flag legacy template Open Day / Orientamento. Per Best 80 di norma **`false`**. Se `true`, cambia `origin` API e alcune validazioni date |
| `origin` | string[] | Array origin lead Eduarth (es. `["website","landing"]`) |
| `courses` | array | Corsi nel form + griglia `CorsiList` |
| `campuses` | array | Sedi + eventuali sessioni Open Day |
| `footer.contacts` | array | Contatti footer |

### Corso (`courses[]`)

```json
{
  "id": "game-design",
  "nomeCorso": "Game Design",
  "nomeEduarth": "game design",
  "dipartimento": "Game Design",
  "sedi": ["milano", "napoli"]
}
```

| Campo | Uso |
|---|---|
| `id` | Chiave UI / fallback icone |
| `nomeCorso` | Label select + card + email / thank-you |
| `nomeEduarth` | Valore inviato a Eduarth (`course` / `course_eduarth`) — **deve coincidere col catalogo CRM** |
| `dipartimento` | Icona/colore in `CorsiList` (+ eventuale campo `department` API) |
| `sedi` | Array di `campus.id` dove il corso è disponibile |

### Sede (`campuses[]`)

```json
{
  "id": "milano",
  "label": "Milano",
  "apiValue": "Milano",
  "address": "Via Console Flaminio 19",
  "sessions": []
}
```

| Campo | Uso |
|---|---|
| `id` | Riferito da `courses[].sedi` |
| `label` | UI e thank-you |
| `apiValue` | Valore `location` verso Eduarth |
| `address` | Mostrato in hero (se ci sono sessioni) e nelle email |
| `sessions` | Array date Open Day `{ id, apiDateTime }`. Se **tutte vuote**, in hero compare “Le sedi:” + elenco label; il form **non** chiede la data |

### Filtro sede ↔ corso (form)

- Selezioni una **sede** → nella select corsi restano solo corsi con quella sede in `sedi`
- Selezioni un **corso** → nella select sedi restano solo le sedi del corso
- “Seleziona la sede” / “Seleziona il corso” (valore vuoto) **svuota entrambi** e ripristina le liste complete

### Icone dipartimento

In `CorsiList.tsx` il mapping è basato su sottostringhe in `dipartimento` (e fallback su `id`).  
Se aggiungi un nuovo dipartimento, aggiorna `DEPARTMENT_STYLES` / `resolveDepartmentKey`.

---

## 2. `.env` (credenziali)

Copia da `.env.example` → `.env` in root progetto.

```env
API_ENVIRONMENT=staging          # staging | production
API_TOKEN_STAGING=...
API_TOKEN_PRODUCTION=...
EMAIL_FROM=contact@accademiamoda.it
EMAIL_FROM_NAME=Accademia IUAD
EMAIL_TO_ACADEMY=...
```

- Letto **solo** da `submit.php` (`loadEnv(__DIR__ . '/../.env')` in dev; in prod il file `.env` deve stare **un livello sopra** la cartella deployata, oppure adattare il path — vedi note deploy).
- **Non** committare `.env`.

| `API_ENVIRONMENT` | Endpoint Eduarth |
|---|---|
| `staging` | `https://staging-eduarth.accademiamoda.it/api/leads/steps/create` |
| `production` | `https://eduarth.accademiamoda.it/api/leads/steps/create` |

---

## 3. Testi / contenuti hardcoded (non in JSON)

Da modificare a mano nei componenti se cambiano:

| Contenuto | File |
|---|---|
| Titolo hero, copy intro, disclaimer agevolazione | `HeroSection.tsx` |
| Data “Prossima scadenza” | `Scadenza.tsx` |
| Importi / conteggi borse | `BorseStudio.tsx` |
| Step “Come partecipare” | `ComePartecipare.tsx` |
| Statistiche | `StatsBlock.tsx` |
| Testimonial (nome, ruolo, quote, icona) | `TestimonialBlock.tsx` |
| Title / OG meta | `index.html` |
| PDF bando | `src/assets/Accademia-IUAD_bando-best80-26_ITA.pdf` + import in `ComePartecipare.tsx` |

---

## 4. Base path produzione

In `vite.config.ts`:

```ts
base: command === 'build' ? '/landing/landing-best-80/' : '/',
```

Se cambi cartella sul server, **aggiorna questo valore**, rifai `npm run build` e rideploya `dist/`.  
Un `base` sbagliato → asset 404 → pagina bianca.

Proxy locale (dev) allineato allo stesso path per `submit.php`.

---

## 5. Flag `is_orientamento`

Questa landing Best 80 **non** è un Open Day/Orientamento “classico”: form = richiesta informazioni borse.

Il codice eredita ancora logica da template Open Day:

- `IS_ORIENTAMENTO` da `landing-config.ts`
- Validazione `open_day_date` solo se esistono sessioni e non è orientamento

**Raccomandazione:** tenere `is_orientamento: false` e `sessions: []` per il comportamento Best 80 attuale (sedi senza date).
