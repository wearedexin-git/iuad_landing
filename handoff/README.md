# Handoff — Landing Content Creation / Storytelling / Produzione Digitale

Documentazione di passaggio di consegna per lo sviluppatore che prende in carico questa landing IUAD.

## Cos’è

Landing marketing/candidatura per il **Master di I Livello in Content Creation, Storytelling e Produzione Digitale** (IUAD + The Jackal Academy).

- **URL produzione**: `https://www.accademiamoda.it/landing/content-creator-storytelling-produzione-digitale/`
- **Stack frontend**: React 18 + TypeScript + Vite 6 + Tailwind CSS v4
- **Backend submit**: PHP (`candidatura.php`) su hosting Apache/PHP dello stesso dominio
- **CRM**: Eduarth (`eduarth.accademiamoda.it`)
- **Thank-you page**: `grazie-per-aver-compilato-il-form.php`

> Nota: il `README.md` in root del repo è legacy (fa riferimento a un’altra landing Art&Copy). Questa cartella `handoff/` è la fonte di verità per **questa** landing.

## Indice documenti

| Doc | Contenuto |
|-----|-----------|
| [01-architettura-e-funzionamento.md](./01-architettura-e-funzionamento.md) | Struttura repo, sezioni UI, flussi utente |
| [02-setup-locale.md](./02-setup-locale.md) | Installazione, `npm run dev`, proxy PHP |
| [03-deploy-produzione.md](./03-deploy-produzione.md) | Build, cosa caricare sul server, permessi |
| [04-backend-candidatura.md](./04-backend-candidatura.md) | Form → PHP → email → CRM → download file |
| [05-configurazioni.md](./05-configurazioni.md) | Base path, GTM, pixel, reCAPTCHA, email, file statici |
| [06-checklist-passaggio.md](./06-checklist-passaggio.md) | Checklist operativa post-handoff |

## Contatti / ownership (da aggiornare)

| Area | Note |
|------|------|
| Codice landing | Repo `landing_content_creation` |
| Hosting / DNS | Dominio `accademiamoda.it` (cartella `/landing/...`) |
| Email candidature | `ufficioculturale@accademiamoda.it` (config in `candidatura.php`) |
| CRM Eduarth | API leads steps create (token in `candidatura.php` / `submit.php`) |

## Avvio rapido

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # output in dist/
```

Per testare il submit in locale serve anche un PHP in ascolto (vedi [02-setup-locale.md](./02-setup-locale.md)).
