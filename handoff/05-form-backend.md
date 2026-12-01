# 05 – Form, backend, email, thank-you

## Flusso end-to-end

1. Utente compila form in `HeroSection` (`#form-section`)
2. Validazione client (`src/app/utils/validation.ts`)
3. `POST` JSON a `{BASE_URL}submit.php`
4. PHP valida payload + config
5. Chiamata API Eduarth
6. Se API OK → email utente + email accademia
7. Risposta JSON con `redirect`
8. Frontend redirect a thank-you
9. Thank-you traccia Meta `Lead` + `dataLayer`

> Le email partono **solo** se Eduarth risponde con successo (`HTTP 200` + `steps_created`).

## Payload frontend → PHP

```json
{
  "first_name": "...",
  "last_name": "...",
  "email": "...",
  "phone_number": "...",
  "how_you_knows": "6",
  "location": "Milano",
  "open_day_date": "2026-09-30 10:00"
}
```

In Orientamento (globale o sede):

```json
"open_day_date": "Da definire"
```

## Payload PHP → Eduarth

Campi principali:

- `location`
- `request_description`
- `first_name`, `last_name`, `email`, `phone_number`
- `lang`: `it`
- `course` (da config)
- `origin` (da config, eventualmente con `orientamento` al posto di `openday`)
- `how_you_knows` (int)
- `open_day_date`

## Email

Implementate in `public/submit.php` con `mail()` + HTML.

| Email | Destinatario | Note |
|-------|--------------|------|
| Conferma utente | email del form | subject/testi Open Day o Orientamento |
| Notifica admin | `EMAIL_TO_ACADEMY` | può contenere più indirizzi separati da virgola |

Fallimento `mail()`: viene loggato, **non** blocca il redirect (il lead è già creato).

## Thank-you page

File: `public/grazie-per-aver-compilato-il-form.html`

Query tipiche dal redirect:

```
grazie-per-aver-compilato-il-form.html?sede=Milano&data=...&tipo=openday
```

oppure `tipo=orientamento`.

La pagina:
- mostra sede (e data se rilevante)
- adatta title / tipo richiesta in base a `tipo`
- traccia Meta Pixel `Lead`
- pusha evento GTM su `dataLayer`

## Tracking analytics

| Tool | Dove | ID |
|------|------|----|
| GTM | `index.html` + thank-you | `GTM-WC7LGZ4B` |
| Meta Pixel | `index.html` + thank-you | `200101197259749` |

Iubenda e vecchio GTM/gtag Ads sono **commentati** in `index.html` / thank-you.

Eventi form lato React: `src/app/utils/preload.ts` (`trackFormEvent` → `fbq` + `dataLayer`).

## Errori comuni

| Sintomo | Causa tipica |
|---------|----------------|
| Submit fallisce in locale | PHP non avviato su `:8888` |
| 422 “Data Open Day non valida” | mismatch sessioni config / sede orientamento senza `"Da definire"` |
| 500 token | `.env` senza token o ambiente sbagliato |
| Config PHP non aggiornata in prod | manca rebuild / `dist/config/openday-config.json` non aggiornato |
