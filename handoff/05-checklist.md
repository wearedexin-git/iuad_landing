# 05 — Checklist di consegna

Usare questa lista in fase di passaggio a un altro sviluppatore.

## Accessi e materiali da consegnare

- [ ] Accesso al repository / cartella progetto
- [ ] Accesso hosting / FTP / pannello dove vive `/landing/landing-best-80/`
- [ ] File `.env` di **staging** e **production** (fuori da git, via canale sicuro)
- [ ] Conferma token Eduarth validi e ambiente da usare in prod (`API_ENVIRONMENT`)
- [ ] Conferma indirizzo `EMAIL_TO_ACADEMY` ufficiale
- [ ] PDF bando aggiornato (se cambia anno / versione)
- [ ] Link a questa cartella `handoff/`

## Verifica codice / config

- [ ] `vite.config.ts` → `base` = `/landing/landing-best-80/`
- [ ] `openday-config.json` → corsi, sedi, `nomeEduarth` allineati a Eduarth
- [ ] `is_orientamento` impostato come desiderato (Best 80 tipicamente `false`)
- [ ] `sessions` vuote se non ci sono date Open Day
- [ ] Data in `Scadenza.tsx` aggiornata
- [ ] Meta title “Best 80” in `index.html` (controllare anche description/canonical legacy)
- [ ] Thank-you filename: `grazie-per-aver-compilato-il-form.html`
- [ ] `submit.php` legge `.env` (non `.env-test`)

## Verifica funzionale (staging)

- [ ] `npm install` + `npm run dev` ok
- [ ] PHP locale + submit ok
- [ ] Filtro sede ↔ corso ok (incluso svuotamento “Seleziona…”)
- [ ] Download bando da “Come partecipare”
- [ ] Hero mobile usa immagine mobile; desktop quella desktop
- [ ] Form card opacità diversa mobile/desktop
- [ ] Lead arriva su Eduarth staging
- [ ] Email utente + accademia ricevute con testi Best 80

## Verifica produzione

- [ ] Deploy completo di `dist/`
- [ ] `.env` raggiungibile dal path usato da `submit.php`
- [ ] Nessun 404 sugli asset
- [ ] Form live → thank-you
- [ ] Tracking Pixel/GTM (PageView + Lead sulla thank-you)

## Debito tecnico noto (da conoscere)

1. **Meta SEO/OG** in `index.html` ancora in parte legati a landing “design-della-comunicazione” / copy Open Day — da allineare a Best 80.
2. **Naming** progetto (`landing-agevolazione`) ≠ path prod (`landing-best-80`).
3. **Logica Open Day / Orientamento** ancora presente nel codice (flag, sessioni, `IS_ORIENTAMENTO`) anche se questa landing è “richiesta informazioni”.
4. Componenti legacy non usati in `App.tsx` (`CourseBlock`, `CarouselBlock`, …).
5. Data scadenza e molti copy marketing sono **hardcoded** nei componenti, non nel JSON.
6. Path `.env` in produzione dipende dalla struttura cartelle sul server (`../.env` rispetto a `submit.php`).

## Contatti (compilare al passaggio)

| Ruolo | Nome | Contatto |
|---|---|---|
| Sviluppatore uscente | | |
| Sviluppatore entrante | | |
| Referente Eduarth / CRM | | |
| Referente marketing / tracking | | |
| Referente contenuti / bando | | |

**Data handoff:** _______________
