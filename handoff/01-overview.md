# 01 – Overview

## Cosa fa questa landing

Landing marketing per il **Master di I Livello in Content Creation, Storytelling e Produzione Digitale** (IUAD in collaborazione con The Jackal).

Obiettivi principali:

1. Presentare il corso e i docenti
2. Far compilare un form di richiesta (Open Day **oppure** Orientamento)
3. Creare lead su **Eduarth** via API
4. Inviare email di conferma all’utente e notifica all’accademia
5. Redirect a thank-you page con tracking (Meta Pixel + GTM)

## Stack

| Layer | Tecnologia |
|-------|------------|
| Frontend | React 18 + Vite 6 + TypeScript + Tailwind 4 |
| Backend form | PHP (`public/submit.php`) |
| API lead | Eduarth (`/api/leads/steps/create`) |
| Email | PHP `mail()` |
| Analytics | GTM `GTM-WC7LGZ4B`, Meta Pixel `200101197259749` |

## Path di produzione

Configurato in `vite.config.ts`:

```
/landing/master-content-creation-storytelling-e-produzione-digitale/
```

In **dev** il `base` è `/`.

## Architettura ad alto livello

```
Browser (React)
  └─ Hero form → POST submit.php
       ├─ Validazione + lettura openday-config.json
       ├─ POST Eduarth (Bearer token da .env)
       ├─ Email utente (HTML)
       ├─ Email accademia (HTML)
       └─ JSON { success, redirect: grazie-per-aver-compilato-il-form.html?... }
            └─ Thank-you page (tracking Lead + dataLayer)
```

## File “sorgente di verità”

| Cosa | Dove |
|------|------|
| Sedi, date, flag orientamento, course, origin, footer | `src/app/config/openday-config.json` |
| Token API + email admin | `.env` (vedi `.env.example`) |
| Ordine sezioni pagina | `src/app/App.tsx` |
| Form UI + validazione client | `src/app/components/HeroSection.tsx` |
| Submit / API / mail | `public/submit.php` |
| Thank-you | `public/grazie-per-aver-compilato-il-form.html` |

> In build, `openday-config.json` viene copiato in `dist/config/` dal plugin Vite `copy-openday-config`, così PHP può leggerlo anche in produzione.
