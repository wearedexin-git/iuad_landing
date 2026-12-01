# 04 — Build e deploy

## Requisiti

- Node.js (compatibile con Vite 6)
- npm (o pnpm; il repo ha override pnpm in `package.json`)
- PHP con `curl` e `mail()` sul server di produzione (e in locale per test form)

## Setup locale

```bash
cd landing_agevolazione
npm install
cp .env.example .env
# Compila .env con token staging / email di test

npm run dev
```

Per testare il submit:

```bash
cd public
php -S localhost:8888
```

Apri l’URL di Vite (es. `http://localhost:5173`).

## Build produzione

```bash
npm run build
```

Output in `dist/`:

- `index.html` con path asset `/landing/landing-best-80/assets/...`
- `assets/` (JS, CSS, immagini, PDF hashed)
- `config/openday-config.json` (copiato dal plugin Vite)
- file da `public/` (`submit.php`, thank-you HTML, logo, ecc.)

**Attenzione:** dopo ogni modifica a config, componenti o `vite.config.ts` base path, rifare la build prima del deploy.

## Cosa caricare sul server

Deploy tipico della cartella `dist/` in:

```
https://www.accademiamoda.it/landing/landing-best-80/
```

Contenuto minimo:

| Path server | Origine |
|---|---|
| `/landing/landing-best-80/index.html` | `dist/index.html` |
| `/landing/landing-best-80/assets/**` | `dist/assets/**` |
| `/landing/landing-best-80/submit.php` | `dist/submit.php` (da `public/`) |
| `/landing/landing-best-80/grazie-per-aver-compilato-il-form.html` | idem |
| `/landing/landing-best-80/config/openday-config.json` | `dist/config/` |
| `/landing/landing-best-80/assets/logo_iuad_black.png` (o path usato dalle email) | da `public/assets` |

### File `.env` sul server

`submit.php` cerca:

```php
$envFile = __DIR__ . '/../.env';
```

Quindi, se `submit.php` è in `/landing/landing-best-80/submit.php`, il `.env` deve stare in:

```
/landing/.env
```

**oppure** adattare il path in `submit.php` per punta a un `.env` nella stessa cartella della landing (scelta da concordare con hosting).

Non caricare `.env` nel repository. Non lasciare token in chiaro in ticket/chat.

## Checklist post-deploy

1. Apri URL produzione: **non** pagina bianca
2. Network: JS/CSS da `/landing/landing-best-80/assets/...` → **200**
3. Compila form di test (ambiente staging se possibile)
4. Verifica lead su Eduarth staging
5. Verifica email utente + email `EMAIL_TO_ACADEMY`
6. Verifica redirect thank-you e parametri `sede` / `corso`
7. Hard refresh (Ctrl+F5) se vedi asset vecchi

## Problema tipico: pagina bianca

**Sintomo:** console con 404 su `/landing/landing-agevolazione/assets/...` (o altro path).

**Causa:** build fatta con `base` Vite diverso dalla cartella reale sul server.

**Fix:** allinea `vite.config.ts` → `base: '/landing/landing-best-80/'`, rebuild, rideploya tutta `dist/` inclusa `index.html`.

## Cambiare URL / cartella

1. Aggiorna `base` in `vite.config.ts`
2. Aggiorna proxy `server.proxy` se usi path assoluti in dev
3. Aggiorna meta canonical / og:url in `index.html` (oggi alcuni meta puntano ancora a landing legacy)
4. `npm run build` + deploy

## Tracking

Configurato in:

- `index.html` (Pixel + GTM)
- thank-you HTML (Lead + dataLayer)

ID Pixel / GTM: verificare con marketing se vanno aggiornati per Best 80.
