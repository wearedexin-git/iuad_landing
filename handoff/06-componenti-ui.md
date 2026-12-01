# 06 – Componenti UI e ordine sezioni

## Entry point

- `src/main.tsx` → monta `App`
- `src/app/App.tsx` → composizione pagina

## Ordine sezioni (da `App.tsx`)

### Open Day (`is_orientamento` globale = false)

1. `Header`
2. `HeroSection` (form)
3. `CosaFaremo`
4. `DocentiBlock`
5. `CoppiaCreativaBlock`
6. `ProfilesBlock`
7. `AgevolazioneBlock`
8. `SperimentareBlock` (bg `#e7b3a8`)
9. `TeaserBlock` (bg bianco)
10. `Footer`

+ `BackToTopBTN` (fixed)

### Orientamento globale (`is_orientamento` = true)

1. `Header`
2. `HeroSection`
3. ~~`CosaFaremo`~~ nascosto
4. `CoppiaCreativaBlock` (copy alternativa)
5. `ProfilesBlock`
6. `AgevolazioneBlock`
7. `DocentiBlock` (copy alternativa)
8. `SperimentareBlock` (bg bianco)
9. `TeaserBlock` (bg `#e7b3a8`)
10. `Footer`

## Componenti chiave

| File | Ruolo |
|------|-------|
| `HeroSection.tsx` | Hero + form + logica sedi/date/orientamento |
| `DocentiBlock.tsx` | Scroll-pin docenti + card (animazione custom, non GSAP) |
| `CosaFaremo.tsx` | Agenda Open Day (solo Open Day) |
| `CoppiaCreativaBlock.tsx` | Intro corso |
| `ProfilesBlock.tsx` | Profili / card griglia |
| `AgevolazioneBlock.tsx` | Early bird / borse / prestito |
| `SperimentareBlock.tsx` | Blocco pratica / tirocinio |
| `TeaserBlock.tsx` | Video teaser + link esterno “Scopri di più” |
| `CTAButton.tsx` | CTA “Prenota ora” → scroll a `#form-section` |
| `BackToTopBTN.tsx` | Bottone torna su dopo header |
| `Footer.tsx` | Contatti da config |

## Design tokens (palette attuale)

| Uso | Colore |
|-----|--------|
| Accent / brand rosso | `#ca352d` |
| Background salmone | `#e7b3a8` |
| Testo scuro | `#201f1f` |
| Font titoli | `font-tiempos` |
| Font body | `font-sarabun` |

## Docenti

Lista in `DocentiBlock.tsx` (`DOCENTI` array):

- immagini importate da `src/assets/`
- griglia desktop 3 colonne; card sola in riga → centrata + alzata (`col-start-2`, `-translate-y-[25%]`)
- mobile: stack verticale
- animazione scroll con pin viewport (attenzione a misure `contentH` / `scrollDist`)

## Note su componenti “legacy”

Nel progetto esistono anche blocchi non montati in `App.tsx` (es. `CourseBlock`, `CarouselBlock`, `TestimonialBlock`, `PlusBlock`). Non farli rientrare senza richiesta esplicita.
