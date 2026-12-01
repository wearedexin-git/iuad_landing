# 03 — Deploy in produzione

## URL e path

| Voce | Valore |
|------|--------|
| Path web | `/landing/content-creator-storytelling-produzione-digitale/` |
| Config Vite `base` (build) | stesso path (vedi `vite.config.ts` → `productionBase`) |
| Cartella tipica sul server | `.../landing/content-creator-storytelling-produzione-digitale/` |
| Log errori condiviso landings | `.../landing/debug-landing.txt` (padre della cartella landing) |

## Procedura

1. Aggiornare codice / contenuti
2. Build:

```bash
npm run build
```

3. Pubblicare **contenuto di `dist/`** nella cartella della landing sul server.

### File PHP critici (devono essere presenti dopo il deploy)

Vite copia `public/` in `dist/`. Verificare sempre che sul server ci siano:

- `candidatura.php`
- `download-candidatura.php`
- `grazie-per-aver-compilato-il-form.php`
- `grazie-per-aver-compilato-il-form.html`
- `uploads/` con:
  - `.htaccess` (Deny all)
  - `index.php` (403)
- `assets/files/*` (PDF/DOC aggiornati)
- (Opzionale ma consigliato) `recaptcha-config.local.php` — **non** è in git; va creato sul server da `.example`

### Permessi

```text
uploads/                  → scrivibile dal PHP (es. 755/775, owner webserver)
uploads/{token}/          → creato a runtime
../debug-landing.txt      → scrivibile (log errori submit)
```

Se `uploads/` non è scrivibile, il submit fallisce con 500.

### Apache vs Nginx

- `.htaccess` in `uploads/` blocca l’accesso diretto **solo su Apache** con `AllowOverride` attivo.
- Su **Nginx** serve una regola esplicita, es.:

```nginx
location ^~ /landing/content-creator-storytelling-produzione-digitale/uploads/ {
    deny all;
}
```

I download devono passare **solo** da `download-candidatura.php`.

## Limiti server obbligatori per candidature “pesanti”

Il form accetta fino a **30MB** totali. Sul server PHP/web:

| Setting | Consigliato |
|---------|-------------|
| `upload_max_filesize` | ≥ 32M (meglio 64M) |
| `post_max_size` | ≥ 32M (meglio 64M) |
| `memory_limit` | ≥ 256M |
| nginx `client_max_body_size` | ≥ 64M |

Se `post_max_size` è troppo basso, PHP riceve `$_POST`/`$_FILES` vuoti → errore 413 loggato in `debug-landing.txt`.

## Cosa non fare

- Non pubblicare solo gli asset JS dimenticando i `.php` di `public/`
- Non rendere `uploads/` listabile o scaricabile via URL diretto
- Non commitare `recaptcha-config.local.php` con secret (è in `.gitignore`)

## Smoke test post-deploy

1. Apertura homepage e scroll sezioni / anchor mobile
2. Download liberatoria, modulo, bando, brief
3. Submit candidatura **senza** bando (solo obbligatori)
4. Submit candidatura **con** link YouTube + documento idea → email con oggetto Bando + CRM description con `- Bando`
5. Click link “Scarica” nell’email admin → download file
6. Thank-you page con sede corretta
7. Verifica GTM / Meta Pixel (Tag Assistant / Pixel Helper)
