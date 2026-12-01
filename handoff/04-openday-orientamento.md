# 04 – Open Day vs Orientamento

Logica centrale della landing. Una sede è in **Orientamento** se:

```
is_orientamento globale === true
  OR
campus.is_orientamento === true
```

## Tre modalità

### A) Open Day puro

- globale `false`
- tutte le sedi `is_orientamento: false` con `sessions` valorizzate

| Area | Comportamento |
|------|----------------|
| Titolo form | `OpenDay` |
| Hero | label + indirizzo + **date** |
| Campo Data | visibile e abilitato |
| `open_day_date` inviato | data selezionata |
| `origin` API | contiene `openday` |
| Email / thank-you | Open Day |

### B) Orientamento GENERICO

- globale `true`

| Area | Comportamento |
|------|----------------|
| Titolo form | `Prenota` |
| Hero intro | “Vieni a scoprire il…” (non “Registrati all’OpenDay…”) |
| Hero extra | frase “Compila il form e prenota il tuo orientamento personalizzato” |
| Hero sedi | label + indirizzo, **senza date** |
| Campo Data | **nascosto** |
| `open_day_date` | `"Da definire"` |
| `origin` API | `openday` → `orientamento` |
| Email / thank-you | Orientamento |
| Blocchi UI | `CosaFaremo` nascosto; ordine sezioni diverso in `App.tsx` |

### C) Orientamento su SINGOLA sede (misto)

- globale `false`
- una o più sedi con `is_orientamento: true` (di solito `sessions: []`)

| Area | Comportamento |
|------|----------------|
| Titolo form | `Prenota` se esiste **almeno una** sede in orientamento |
| Hero | tutte le sedi; date solo sulle sedi Open Day |
| Campo Data | **sempre visibile** nel layout |
| Data su sede Open Day | abilitata |
| Data su sede Orientamento | **disabilitata**, valore `"Da definire"` |
| Submit / email / lead | dipendono dalla **sede selezionata** |

## Helper frontend (`HeroSection.tsx`)

- `IS_ORIENTAMENTO_GLOBAL`
- `isCampusOrientamento(campus)`
- `campusNeedsDateField(campus)`
- `hideDateField = IS_ORIENTAMENTO_GLOBAL`  
  (solo globale nasconde la Data; in mixed resta montata e si disabilita)

## Backend (`submit.php`)

Dopo aver risolto la sede:

```php
$isOrientamento = $isOrientamentoGlobal || !empty($selectedCampusConfig['is_orientamento']);
```

Poi:
- rewrite `origin` se orientamento
- validazione data (`Da definire` vs sessioni valide)
- testi email dinamici
- redirect thank-you con `tipo=openday|orientamento`

## UI copy dipendente da orientamento globale

Oltre al form, diversi blocchi leggono `IS_ORIENTAMENTO_GLOBAL`:

| Componente | Effetto |
|------------|---------|
| `App.tsx` | ordine sezioni + nasconde `CosaFaremo` |
| `HeroSection.tsx` | intro + sedi/date + form |
| `CoppiaCreativaBlock.tsx` | testo descrittivo alternativo |
| `DocentiBlock.tsx` | testo descrittivo alternativo |
| `SperimentareBlock.tsx` | background (invertito in Open Day) |
| `TeaserBlock.tsx` | background (invertito in Open Day) |

## Checklist test rapida

1. Globale `false`, sessioni ok → date in hero + Data obbligatoria  
2. Globale `true` → Data nascosta, lead Orientamento, sedi senza date  
3. Globale `false`, Napoli `is_orientamento: true` → Data sempre lì; disabilitata solo su Napoli; lead Orientamento solo se Napoli selezionata  
