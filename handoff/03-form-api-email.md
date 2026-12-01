# 03 — Form, API ed email

## Flusso end-to-end

```
Utente compila HeroSection form
        │
        ▼
POST JSON → submit.php  (path: BASE_URL + "submit.php")
        │
        ├─ Valida campi + corso/sede coerenti con openday-config.json
        ├─ Chiama Eduarth (Bearer token da .env)
        ├─ Invia email utente (conferma)
        ├─ Invia email accademia (notifica)
        └─ Risponde JSON { success, redirect: "grazie-per-aver-compilato-il-form.html?..." }
        │
        ▼
Frontend: window.location = BASE_URL + redirect
        │
        ▼
Thank-you page (static HTML) + tracking Lead
```

## Campi form (frontend → PHP)

Inviati da `HeroSection.tsx` (nomi tipici):

| Campo frontend | Obbligatorio | Note |
|---|---|---|
| `first_name` | sì | |
| `last_name` | sì | |
| `email` | sì | |
| `phone_number` | sì | |
| `how_you_knows` | sì | select numerica |
| `location` | sì | `campus.apiValue` (es. `"Milano"`) |
| `course_eduarth` | sì | `course.nomeEduarth` |
| `open_day_date` | solo se config ha sessioni | altrimenti omesso |

Privacy: checkbox obbligatoria solo lato client (non inviata come campo API).

## Validazioni PHP

`public/submit.php`:

1. Metodo POST + JSON
2. Campi obbligatori
3. `course_eduarth` presente in config
4. `location` presente in config
5. Corso disponibile per la sede (`courses[].sedi` ↔ `campus.id`)
6. Se ci sono sessioni Open Day: data valida per quella sede

## Payload Eduarth (sintesi)

Campi tipici costruiti in PHP:

- `location`, `first_name`, `last_name`, `email`, `phone_number`
- `course`: array con `nomeEduarth`
- `department` (se dipartimento configurato)
- `request_description` da config
- `origin` da config (+ remap `openday`→`orientamento` se flag attivo)
- `how_you_knows` (int)
- `lang`: `it`
- `open_day_date` solo se applicabile

Endpoint:

- Staging: `https://staging-eduarth.accademiamoda.it/api/leads/steps/create`
- Production: `https://eduarth.accademiamoda.it/api/leads/steps/create`

## Email

Config da `.env`: `EMAIL_FROM`, `EMAIL_FROM_NAME`, `EMAIL_TO_ACADEMY`.

### Email utente

- **Oggetto (Best 80):** `Richiesta inviata con successo – Best 80 | IUAD`
- **Titolo body:** Richiesta inviata con successo
- **Tipo richiesta mostrato:** `Informazioni - Best80`
- **Niente** riga “Data Open Day” (rimossa per questa landing)
- Riepilogo: tipo, sede, indirizzo, corso

### Email accademia

- **Oggetto:** `Nuova richiesta informazioni – {nomeCorso}`
- **Titolo body:** Nuova richiesta informazioni
- Dati personali + dettagli richiesta (senza data Open Day)

Invio tramite `mail()` PHP. Se fallisce, viene loggato ma la lead API può comunque risultare ok (controllare log server).

## Thank-you page

File: `public/grazie-per-aver-compilato-il-form.html`  
(Nome lungo voluto; **non** è più `grazie.html`.)

Query string tipiche da redirect:

- `sede`
- `corso`
- `tipo` (es. `Informazioni - Best80`)

Mostra titolo “Richiesta avvenuta con successo” + messaggio ricontatto agevolazione.  
Tracking: Meta Pixel `Lead`, dataLayer event `thankyou_richiesta_informazioni`.

Preload: `src/app/utils/preload.ts` punta allo stesso filename.

## Sviluppo locale del form

1. `npm run dev` (Vite, tipicamente porta 5173)
2. In un altro terminale, dalla cartella `public/`:

   ```bash
   php -S localhost:8888
   ```

3. Il proxy in `vite.config.ts` inoltra `/submit.php` (e il path produzione) a `localhost:8888`.

Senza PHP attivo → errori di rete / JSON non valido in console form.

## CORS

`submit.php` permette origin locali `http://localhost:5173` e `:3000`.  
In produzione stesso dominio → CORS non serve.
