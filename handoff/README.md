# Handoff — Landing Best 80 (IUAD)

Documentazione di passaggio di consegna per lo sviluppatore che prende in carico la landing **Best 80** (borse di studio IUAD).

| Campo | Valore |
|---|---|
| **Nome progetto (repo/folder)** | `landing_agevolazione` / `landing-agevolazione` |
| **URL produzione** | https://www.accademiamoda.it/landing/landing-best-80/ |
| **Base path Vite (build)** | `/landing/landing-best-80/` |
| **Stack** | React 18 + Vite 6 + Tailwind 4 + PHP (`submit.php`) |
| **CRM / API lead** | Eduarth (`/api/leads/steps/create`) |

## Indice documenti

1. [01 — Architettura e struttura](./01-architettura.md) — come è fatta la landing, blocchi, stack
2. [02 — Configurazione](./02-configurazione.md) — `openday-config.json`, `.env`, testi hardcoded
3. [03 — Form, API ed email](./03-form-api-email.md) — flusso lead, validazioni, thank-you
4. [04 — Build e deploy](./04-build-deploy.md) — setup locale, build, cosa caricare sul server
5. [05 — Checklist di consegna](./05-checklist.md) — verifica pre/post handoff

## In sintesi (30 secondi)

- Landing **statica SPA React** con form che invia a `submit.php`.
- `submit.php` valida i dati, chiama **Eduarth**, invia **2 email** (utente + accademia), redirect alla thank-you page.
- Corsi, sedi e footer si configurano in `src/app/config/openday-config.json`.
- Credenziali API/email in `.env` (mai in git).
- In produzione gli asset devono avere path `/landing/landing-best-80/...` (se il `base` Vite è sbagliato → **pagina bianca / 404 JS**).

## Contatti utili (da aggiornare)

- Sviluppo / handoff: _(inserire nome e email)_
- Token Eduarth / ambiente: _(referente tecnico IUAD / Netengine)_
- Email notifiche accademia: configurata in `.env` → `EMAIL_TO_ACADEMY`
