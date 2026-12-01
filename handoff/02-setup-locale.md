# 02 – Setup locale

## Prerequisiti

- Node.js **18+**
- npm (o pnpm)
- PHP **8.0+** (necessario per testare il form)

## Installazione

```bash
cd landing_master_jackal
npm install
cp .env.example .env
```

Compila `.env` con token Eduarth reali (staging/production) e destinatario email admin.

## Avvio sviluppo

### 1) Frontend Vite

```bash
npm run dev
```

Di solito: `http://localhost:5173`

### 2) Backend PHP (obbligatorio per submit)

Da un secondo terminale:

```bash
cd public
php -S localhost:8888
```

Vite fa proxy di `submit.php` verso `localhost:8888` (vedi `vite.config.ts`).

Senza PHP attivo, il form in submit fallisce (risposta non JSON / errore di rete).

## Comandi utili

```bash
npm run dev       # sviluppo
npm run build     # build production → cartella dist/
npm run preview   # preview locale della build
```

## Note

- Non committare `.env`
- I file in `dist/` sono output di build: per modifiche backend lavora su `public/submit.php` e `public/grazie-per-aver-compilato-il-form.html`, poi rebuild
- Font e asset: `src/assets/` (immagini docenti, logo Jackal, video teaser)
