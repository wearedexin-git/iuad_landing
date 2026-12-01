# Handoff – Landing Master Content Creation / The Jackal

Documentazione di passaggio di consegne per sviluppatori che prendono in carico questa landing.

## Indice

| Documento | Contenuto |
|-----------|-----------|
| [01-overview.md](./01-overview.md) | Cos’è il progetto, stack, URL di produzione |
| [02-setup-locale.md](./02-setup-locale.md) | Installazione, `.env`, avvio frontend + PHP |
| [03-configurazione.md](./03-configurazione.md) | `openday-config.json` e variabili ambiente |
| [04-openday-orientamento.md](./04-openday-orientamento.md) | Logica Open Day vs Orientamento (globale / per sede) |
| [05-form-backend.md](./05-form-backend.md) | Flusso form → `submit.php` → Eduarth → email → thank-you |
| [06-componenti-ui.md](./06-componenti-ui.md) | Ordine blocchi, cosa cambia in orientamento |
| [07-deploy.md](./07-deploy.md) | Build, path base, cosa pubblicare |
| [08-checklist.md](./08-checklist.md) | Checklist operativa e test |

## Contatto / contesto

- **Prodotto:** landing Master di I Livello in Content Creation, Storytelling e Produzione Digitale (IUAD × The Jackal)
- **Repo path tipico:** `landing_master_jackal/`
- **Config operativa principale:** `src/app/config/openday-config.json`
- **Backend form:** `public/submit.php` (copiato in `dist/` al build)

## Lettura consigliata (ordine)

1. Overview  
2. Setup locale  
3. Configurazione  
4. Open Day / Orientamento  
5. Form & backend  
6. Deploy + checklist  
