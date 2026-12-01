# 07 – Deploy

## Build

```bash
npm run build
```

Output: cartella `dist/`

## Cosa deve finire sul server

Contenuto di `dist/`, in particolare:

- `index.html`
- `assets/` (JS/CSS/immagini/font/video hashed)
- `submit.php` (da `public/`)
- `grazie-per-aver-compilato-il-form.html`
- `config/openday-config.json` (copiato dal plugin Vite in build)
- eventuali asset statici da `public/` (favicon, logo email, ecc.)

## Path base

`vite.config.ts` imposta in build:

```
base: '/landing/master-content-creation-storytelling-e-produzione-digitale/'
```

Se cambia l’URL di pubblicazione, aggiornare **questo** valore e rifare build.

## Ambiente PHP

Sul server serve:

- PHP con `curl` e `mail()` funzionanti
- `.env` nella root del progetto deployata (o percorso atteso da `submit.php`: `__DIR__ . '/../.env'` rispetto a `submit.php`)

Verifica post-deploy:

1. Apertura landing
2. Submit form di test su staging
3. Lead creato in Eduarth
4. Email utente + admin ricevute
5. Redirect thank-you corretta
6. Pixel/GTM presenti in Network / Tag Assistant

## Aggiornare solo config sedi/date

1. Modifica `src/app/config/openday-config.json`
2. `npm run build`
3. Pubblica di nuovo `dist/` (almeno `config/openday-config.json` + bundle se cambiano testi UI)

> Non basta aggiornare solo `src/...` sul server: PHP in produzione legge `dist/config/openday-config.json`.

## Analytics

- GTM attivo: `GTM-WC7LGZ4B`
- Meta Pixel attivo: `200101197259749`
- Iubenda / vecchio GTM / gtag Ads: commentati (non riattivare senza richiesta)
