# 01 — Architettura e struttura

## Stack

- **Frontend:** React 18, Vite 6, TypeScript, Tailwind CSS 4
- **Backend form:** PHP (`public/submit.php`) — unico endpoint server-side
- **API esterna:** Eduarth (staging o production, scelto da `.env`)
- **Tracking:** Meta Pixel + Google Tag Manager (in `index.html` e thank-you page)

## Struttura cartelle rilevanti

```
landing_agevolazione/
├── handoff/                      ← questa documentazione
├── index.html                    ← shell HTML + meta + pixel/GTM
├── package.json
├── vite.config.ts                ← base path produzione + proxy PHP
├── .env                          ← credenziali (NON in git)
├── .env.example                  ← template credenziali
├── public/
│   ├── submit.php                ← endpoint form
│   ├── grazie-per-aver-compilato-il-form.html
│   └── assets/                   ← logo, ecc. copiati così come sono
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx               ← composizione blocchi pagina
│   │   ├── config/
│   │   │   ├── openday-config.json   ← CONFIG PRINCIPALE
│   │   │   └── landing-config.ts     ← helper da JSON (IS_ORIENTAMENTO, origin)
│   │   ├── components/           ← blocchi UI
│   │   ├── utils/                ← validation, preload, tracking form
│   │   └── hooks/
│   ├── assets/                   ← immagini, PDF bando, font
│   ├── imports/                  ← path SVG (icone dipartimento)
│   └── styles/theme.css          ← palette brand
└── dist/                         ← output di `npm run build` (da deployare)
```

## Ordine dei blocchi in pagina

Definito in `src/app/App.tsx`:

| # | Componente | Ruolo |
|---|---|---|
| 1 | `Header` | Logo + CTA (scroll al form) |
| 2 | `HeroSection` | Hero + form lead (`#form-section`) |
| 3 | `BorseStudio` | 80 borse (card importi) |
| 4 | `Scadenza` | Banner data scadenza (hardcoded) |
| 5 | `ComePartecipare` | 4 step + download PDF bando |
| 6 | `CorsiList` | Griglia corsi da config + icone dipartimento |
| 7 | `PlusBlock` | Blocco “plus” animato |
| 8 | `StatsBlock` | Statistiche (50+, 80%, …) |
| 9 | `TestimonialBlock` | 3 testimonial con icone dipartimento |
| 10 | `Footer` | Contatti da config |

Le CTA tipiche (`onBookClick`) fanno scroll smooth a `#form-section` (hero).

## Design system (brand)

In `src/styles/theme.css`:

| Token | Valore | Uso |
|---|---|---|
| `--landing-primary` | `#201F1F` | Testi scuri, bottoni, bordi |
| `--landing-secondary` | `#F2F2F2` | Sfondo pagina / sezioni grigie |
| `--landing-on-dark` | `#ffffff` | Testo su sfondo scuro |

Font:

- **Titoli:** `font-tiempos` (Tiempos Headline)
- **Corpo:** `font-sarabun` (Sarabun, Google Fonts + eventuali woff locali)

Classi Tailwind tipiche: `bg-landing-primary`, `text-landing-primary`, `bg-landing-secondary`.

## Icone dipartimento

Usate in `CorsiList` e `TestimonialBlock`. Mapping per dipartimento (e fallback su `course.id`):

| Chiave | Icona | Colore testo tipico |
|---|---|---|
| Comunicazione | `EyeIcon` | `#C26934` |
| Interni / Architettura | `LampIcon` | `#3E5146` |
| Game | `ControllerIcon` | `#8F8A2A` |
| Cinema / Regia | `RegiaIcon` | `#76211E` |
| Moda / Fashion | `FashionIcon` | `#7E99B1` |

File SVG path: `src/imports/svg-*.ts` + asset SVG in `src/assets/` dove serve.

## Asset importanti

| File | Uso |
|---|---|
| `src/assets/agevolazione_hero_bg.png` | Background hero desktop |
| `src/assets/agevolazione_hero_bg-mobile.jpg` | Background hero mobile (`< md`) |
| `src/assets/Accademia-IUAD_bando-best80-26_ITA.pdf` | Download “Scarica il bando” (import Vite → hash in `dist/assets/`) |

## Componenti legacy / non in pagina

Presenti nel repo ma **non** montati in `App.tsx` (residui da template altre landing):

- `CourseBlock.tsx`
- `CoppiaCreativaBlock.tsx`
- `CarouselBlock.tsx`
- `TextBlock.tsx`

Non eliminarli senza accordo: possono servire come riferimento, ma non influenzano la pagina live.

## Nota sul naming

Il progetto nasce come “landing agevolazione”; in produzione il path ufficiale è **`landing-best-80`**.  
`package.json` può ancora chiamarsi `landing-agevolazione`: il path che conta in prod è `vite.config.ts` → `base`.
