# 06 — Checklist passaggio di consegna

## Accessi da verificare

- [ ] Repo Git / codice sorgente
- [ ] Hosting FTP/SFTP o pannello deploy cartella `/landing/content-creator-storytelling-produzione-digitale/`
- [ ] Lettura `debug-landing.txt` in `/landing/`
- [ ] Console Google Tag Manager (`GTM-WC7LGZ4B`)
- [ ] Meta Business / Pixel `200101197259749`
- [ ] reCAPTCHA admin (site + secret)
- [ ] Credenziali / token API Eduarth (o contatto chi li gestisce)
- [ ] Casella `ufficioculturale@accademiamoda.it` (ricezione candidature)

## Conoscenza funzionale

- [ ] Capito flusso form → `candidatura.php` → email + CRM → thank-you
- [ ] Capita regola Bando (link + documento idea insieme)
- [ ] Capito storage `uploads/` + download token 30 giorni
- [ ] Capito perché non si allegano file grandi all’email
- [ ] Sapere dove aggiornare base path (`vite.config.ts`)
- [ ] Sapere dove aggiornare nomi PDF/DOC

## Ambiente

- [ ] `npm install` + `npm run dev` ok
- [ ] PHP locale su `:8888` + proxy Vite ok (test submit)
- [ ] `npm run build` produce `dist/` completo di PHP

## Prima modifica “vera” consigliata

1. Cambiare un testo minore in `RichiestaBorsaStudio` o `PercorsoSelezione`
2. Build + deploy
3. Verificare live + un submit di test con file piccoli
4. Controllare email admin (link download) e CRM

## Troubleshooting rapido

| Sintomo | Dove guardare |
|---------|----------------|
| Errore generico sul form | Network → response `candidatura.php`; `debug-landing.txt` |
| 413 / “Nessun dato ricevuto” | `post_max_size` / `upload_max_filesize` / nginx body size |
| 500 su submit | Log PHP + `debug-landing.txt` (fatal); permessi `uploads/` |
| Link download 403/404 | Path token, `.htaccess`, file spostati, scadenza 30gg |
| Bando non scatta | Mancano link **o** documento idea (servono entrambi) |
| reCAPTCHA 403 | `recaptcha-config.local.php` sul server, domain allowlist Google |
| PDF 404 | Nome file in React ≠ file in `assets/files/` |

## Debito tecnico noto

1. Token CRM / API hardcoded nei PHP
2. `README.md` root non aggiornato (descrive altra landing)
3. `submit.php` legacy ancora in `public/`
4. Nessuna pulizia automatica di `uploads/` scaduti (solo blocco download)
5. Su Nginx serve deny esplicito su `uploads/`
6. Messaggio errore UI form ancora generico (non mostra sempre `message` server)

## Documenti correlati

- [01 Architettura](./01-architettura-e-funzionamento.md)
- [02 Setup locale](./02-setup-locale.md)
- [03 Deploy](./03-deploy-produzione.md)
- [04 Backend](./04-backend-candidatura.md)
- [05 Configurazioni](./05-configurazioni.md)
