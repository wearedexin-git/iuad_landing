# 08 – Checklist handoff / QA

## Onboarding sviluppatore

- [ ] Repo clonato, `npm install` ok
- [ ] `.env` creato da `.env.example` con token staging
- [ ] `npm run dev` ok
- [ ] `php -S localhost:8888` da `public/` ok
- [ ] Submit form in locale crea lead staging
- [ ] Email utente + admin ricevute (o almeno log PHP senza errori fatali)
- [ ] Letti i doc in `handoff/` (overview → config → orientamento → form → deploy)

## Test funzionali obbligatori

### Open Day puro

- [ ] Hero mostra sedi + indirizzi + date
- [ ] Form titolo `OpenDay`
- [ ] Campo Data obbligatorio
- [ ] Lead con `origin` contenente `openday`
- [ ] Email “Open Day”
- [ ] Thank-you `tipo=openday`

### Orientamento globale

- [ ] `is_orientamento: true`
- [ ] Hero intro “Vieni a scoprire il…”
- [ ] Frase orientamento + sedi senza date
- [ ] Campo Data nascosto
- [ ] `CosaFaremo` assente
- [ ] Lead con `orientamento` in `origin`
- [ ] `open_day_date = Da definire`
- [ ] Email “Orientamento”
- [ ] Thank-you `tipo=orientamento`

### Orientamento singola sede

- [ ] Solo una sede `is_orientamento: true`
- [ ] Titolo form `Prenota`
- [ ] Data sempre visibile
- [ ] Su sede orientamento: Data disabled + “Da definire”
- [ ] Su sede Open Day: Data abilitata
- [ ] Lead/email corretti in base alla sede scelta

## Operazioni ricorrenti

| Task | Dove |
|------|------|
| Cambiare date Open Day | `openday-config.json` → `sessions` |
| Passare a orientamento globale | `is_orientamento: true` |
| Orientamento solo Napoli | `campuses[napoli].is_orientamento: true`, `sessions: []` |
| Cambiare email admin | `.env` → `EMAIL_TO_ACADEMY` |
| Aggiornare docenti/immagini | `DocentiBlock.tsx` + `src/assets/` |
| Cambiare URL teaser esterno | `TeaserBlock.tsx` |

## Non fare

- Non modificare `dist/` a mano come sorgente
- Non committare `.env`
- Non riattivare Iubenda / vecchio GTM senza brief
- Non assumere che cambiare solo `src/app/config/...` aggiorni PHP in prod senza rebuild

## Contatti utili (da verificare con il team)

- Eduarth / CRM: team interno IUAD / Netengine
- Hosting / DNS: team infrastruttura
- Contenuti copy / date: marketing IUAD
