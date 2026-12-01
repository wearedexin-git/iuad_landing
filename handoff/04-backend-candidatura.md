# 04 — Backend candidatura

Endpoint principale: `public/candidatura.php` (in prod: `{base}/candidatura.php`).

## Flusso dettagliato

1. **CORS** — solo per origin locali (`localhost:5173`, `localhost:3000`)
2. **Body vuoto** — se `$_POST` e `$_FILES` vuoti → 413 (spesso `post_max_size`)
3. **Validazione campi** — nome, cognome, email, telefono, sede, privacy
4. **reCAPTCHA v3** — solo se esiste `recaptcha-config.local.php` con secret
5. **Validazione file** — size, `is_uploaded_file`, allowlist estensioni, blocco estensioni pericolose nel nome
6. **Regola Bando** — `video_link` XOR `documento_idea` → 422; entrambi → `$hasBando = true`
7. **Storage** — salvataggio sempre in `uploads/{token64}/files/` + `meta.json`
8. **Email admin** — HTML con link download (niente allegati binari grandi)
9. **Email utente** — template da `grazie-per-aver-compilato-il-form.html` (best-effort)
10. **CRM Eduarth** — best-effort (il fallimento CRM **non** blocca lo success JSON)

Risposta success:

```json
{ "success": true, "crm": { ... } }
```

## Email amministrazione

Config attuale in codice:

```php
$to = 'ufficioculturale@accademiamoda.it';
$from = 'no-reply@accademiamoda.it';
```

| Condizione | Subject |
|------------|---------|
| Candidatura normale | `Nuova candidatura – Master in Content Creation...` |
| Con Bando | `Nuova Candidatura con richiesta Bando` |

Il corpo elenca i file con link:

`download-candidatura.php?t={TOKEN}&f={01|02|...}`

## Download protetto (`download-candidatura.php`)

Sicurezza:

- Token opaco 64 hex (`random_bytes(32)`)
- Cartella `uploads/` negata via `.htaccess` / `index.php`
- Validazione token/file id, anti path-traversal (`realpath`)
- Scadenza da `meta.json` → **30 giorni** (`410 Link scaduto`)
- Serve come `application/octet-stream` + `Content-Disposition: attachment`

### Struttura storage

```
uploads/
  {token}/
    meta.json
    files/
      01_cv.pdf
      02_autocertificazione.pdf
      ...
```

## Allowlist estensioni

| Campo | Estensioni |
|-------|------------|
| `cv` | pdf, doc, docx |
| `autocertificazione` | pdf, doc, docx |
| `liberatoria` | pdf, doc, docx |
| `documento_idea` | pdf, doc, docx, ppt, pptx |
| `portfolio_zip` | zip |

## CRM Eduarth

Payload rilevante:

```php
'request_description' => $hasBando
  ? 'Richiesta da Landing – Candidatura - Bando'
  : 'Richiesta da Landing – Candidatura',
'course' => ['content creation storytelling e produzione digitale'],
'origin' => ['website', 'landing'],
'how_you_knows' => 7, // fallback "Altro"
```

- Staging / prod controllati da `$isStaging` in `candidatura.php`
- Token Bearer presenti nel file PHP (attenzione sicurezza: idealmente spostare in config non versionata)

## Logging errori

Ogni `fail()` e i fatal PHP (shutdown handler) scrivono su:

1. Preferenza: `../debug-landing.txt` (cartella `/landing/`)
2. Fallback: `uploads/../` → `debug-landing.txt` nella cartella landing stessa (`__DIR__/debug-landing.txt`)

Ogni entry JSON include: landing slug, path, http code, message, sizes file, limiti PHP, preview campi.

**Importante**: se il processo muore per OOM prima del log, può non esserci riga. Da quando gli allegati non vanno più in `mail()`, questo caso è molto meno frequente.

## Perché non si allegano più i file all’email

Con ~20–30MB di allegati, `mail()` + base64 faceva esaurire memoria / rifiutava il messaggio → **HTTP 500** senza JSON utile.  
Soluzione adottata: salvare su disco + link firmati per token/scadenza.

## File legacy

`submit.php` è un altro endpoint (Open Day / JSON API) con token Eduarth e redirect storico a thank-you. **Il form React attuale non lo chiama.**
