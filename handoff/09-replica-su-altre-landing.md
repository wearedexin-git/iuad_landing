# 09 – Replica della logica su altre landing

Prompt sintetico da usare su landing che **non** hanno ancora Open Day / Orientamento globale + per sede.

---

Replica la logica Open Day / Orientamento di questa landing Master Jackal.

### Config

In `openday-config.json` (o equivalente):

- root `is_orientamento: boolean` → Orientamento **globale**
- `campuses[].is_orientamento: boolean` → Orientamento **per sede**
- `campuses[].sessions[]` con `apiDateTime: "YYYY-MM-DD HH:mm"`
- `origin` base tipo `["website","landing","openday"]`

Helper: sede in orientamento se `global || campus.is_orientamento`.

### Casi

1. **Open Day puro**  
   Globale false, sedi con sessioni → titolo OpenDay, date in hero, Data obbligatoria, origin `openday`.

2. **Orientamento globale**  
   Globale true → titolo Prenota, sedi con indirizzo senza date, frase orientamento in hero, Data **nascosta**, `open_day_date="Da definire"`, origin `openday→orientamento`, email/thank-you Orientamento, nascondi blocchi Open Day-only.

3. **Orientamento singola sede**  
   Globale false + una sede `is_orientamento:true` → titolo Prenota se esiste almeno una sede orientamento; hero misto; Data **sempre visibile**; su sede orientamento Data disabled + “Da definire”; lead/email dipendono dalla sede selezionata.

### Frontend form

- `hideDateField = global only`
- mixed: Data sempre montata, disable se sede orientamento
- submit invia `"Da definire"` se non serve campo data

### Backend submit

```text
$isOrientamento = global || selectedCampus.is_orientamento
```

- rewrite origin
- valida data
- email dinamiche
- redirect thank-you con `tipo=openday|orientamento`

### Vincoli

Non rompere config esistente; allinea frontend e backend; testa i 3 casi.

---

Per il prompt esteso (accettazione + checklist), vedi anche la chat di progetto / doc `04-openday-orientamento.md`.
