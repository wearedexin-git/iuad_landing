# 05 — Configurazioni

## Base path produzione

File: `vite.config.ts`

```ts
const productionBase = "/landing/content-creator-storytelling-produzione-digitale/";
```

- In `npm run dev` → `base: "/"`
- In `npm run build` → `base: productionBase`

Se si sposta la landing su un altro path, aggiornare **solo** `productionBase` e rifare build/deploy. Tutti i `import.meta.env.BASE_URL` (form, download documenti, redirect thank-you) si adeguano.

## Tracking & analytics

### Attivi (`index.html` + thank-you PHP/HTML)

| Tool | ID / note |
|------|-----------|
| Google Tag Manager | `GTM-WC7LGZ4B` (script head + noscript body) |
| Meta Pixel | `200101197259749` — `PageView` in landing; su thank-you anche `Lead` |

### Dismessi / commentati

| Tool | Note |
|------|------|
| iubenda | Script commentati — **non** ripristinare senza decisione privacy |
| GTM legacy | `GTM-TG4VGWW` |
| Google Ads gtag | `AW-1001604186` + conversion snippet thank-you |

## reCAPTCHA v3

### Frontend (`index.html`)

```js
window.iuadRichiestaInfo = {
  recaptchaSiteKey: "…",
  recaptchaAction: "candidatura",
};
```

### Backend

- Template: `public/recaptcha-config.local.php.example`
- Produzione: copiare in `recaptcha-config.local.php` **sul server** (gitignored)
- Se il file secret **non** esiste → validazione server-side disabilitata
- Action attesa: `candidatura`
- Score minimo default: `0.5`

## Email

| Chiave | Valore attuale in `candidatura.php` |
|--------|-------------------------------------|
| Destinatario admin | `ufficioculturale@accademiamoda.it` |
| From | `no-reply@accademiamoda.it` |
| From name | `IUAD Accademia della Moda` |

Per aggiungere destinatari: lista separata da virgola in `$to`.

## Documenti statici (nomi file da tenere allineati)

| Componente | Variabile | File in `public/assets/files/` |
|------------|-----------|--------------------------------|
| `RichiestaBorsaStudio.tsx` | `bandoFileName` | `Bando-Go-Viral.pdf` |
| `RichiestaBorsaStudio.tsx` | `briefFileName` | `Brief per prova di ammissione al Master Accademico di I Livello in Content Creation.pdf` |
| `CandidaturaForm.tsx` | liberatoria | `Liberatoria e Privacy Accademia IUAD.pdf` |
| `CandidaturaForm.tsx` | autocertificazione | `Modulo di Autocertificazione e Candidatura Master.docx` |

## Scadenza download allegati

In `candidatura.php`:

```php
$expiresAt = time() + (30 * 24 * 60 * 60); // 30 giorni
```

Per cambiare la durata, modificare questa riga e rideployare `candidatura.php`. I `meta.json` già generati restano con la vecchia scadenza.

## CRM Eduarth

In `candidatura.php` / `submit.php`:

- `$isStaging = false` → API produzione
- Token Bearer e URL API sono hardcoded nei PHP

**Raccomandazione**: spostare token in un file config locale non versionato (come reCAPTCHA).

## Font

- **Tiempos Headline** — titoli
- **Sarabun** — corpo (anche via Google Fonts in `index.html`)
- Thank-you page usa `@font-face` su `/assets/fonts/...` (path assoluto dal dominio root: verificare presenza sul server IUAD)
