# 02 — Setup locale

## Requisiti

- Node.js (LTS consigliata) + npm
- PHP 8.x con estensioni: `curl`, `fileinfo`, `json`, `mbstring` (per test submit)
- (Opzionale) mail locale / MailHog se si vuole verificare le email

## Installazione

```bash
cd landing_content_creation
npm install
npm run dev
```

Apri `http://localhost:5173/`.

In dev, Vite usa `base: "/"`. In produzione il base path è diverso (vedi `vite.config.ts`).

## Proxy PHP in sviluppo

`vite.config.ts` inoltra:

- `/candidatura.php` → `http://127.0.0.1:8888`
- `/submit.php` → `http://127.0.0.1:8888`

Per testare il form:

```bash
# da una shell, nella cartella public (o dist dopo build)
cd public
php -S 127.0.0.1:8888
```

Assicurati che:

1. `public/uploads/` esista e sia scrivibile
2. (Opzionale) `public/recaptcha-config.local.php` esista — se assente, la verifica server-side reCAPTCHA è **skip**ata
3. I limiti PHP locali (`post_max_size`, `upload_max_filesize`) siano ≥ 32M se carichi allegati reali

Esempio `php.ini` / flag CLI:

```bash
php -S 127.0.0.1:8888 -d upload_max_filesize=64M -d post_max_size=64M -d memory_limit=256M
```

## Asset e font

- PDF/DOC: `public/assets/files/`
- Font custom referenziati anche nelle thank-you page (path assoluti `/assets/fonts/...` su produzione — verificare che esistano sul server IUAD)

## Comandi utili

| Comando | Effetto |
|---------|---------|
| `npm run dev` | Dev server Vite |
| `npm run build` | Build produzione in `dist/` |

Non c’è suite test automatizzata nel repo.
