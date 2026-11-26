# With or Without You (U2) – Smart Meeting Assistant (Front-End POC)

POC Front-End ispirato al calendario di **Microsoft Teams** (vista **Work Week Lun–Ven**), progettato con architettura disaccoppiata dal Back-End.

## Avvio rapido

```bash
npm install
npm run dev
```

## Architettura e Disaccoppiamento Back-End

Tutti i componenti React dipendono esclusivamente dai modelli di dominio stabili e dall'interfaccia `ICalendarService`:

- `src/domain/models.ts`: Modelli stabili lato Front-End (`CalendarEvent`, `CreateEventInput`, `AiDecisionBreakdown`, `Participant`, `AppNotification`, ecc.).
- `src/services/ICalendarService.ts`: Contratto astratto per tutte le interazioni col Back-End.
- `src/services/MockCalendarService.ts`: Implementazione locale con dataset simulato e motore di valutazione AI per demo/POC immediato.
- `src/services/HttpCalendarService.ts` + `src/services/adapters/backendMapper.ts`: Client HTTP e layer **Adapter/Mapper** (`RawBackendEventDto` ↔ `CalendarEvent`). Se la struttura JSON del Back-End cambia nel tempo, basta aggiornare `backendMapper.ts` senza toccare alcun componente UI.
- `src/services/calendarService.ts`: Factory automatica:
  - Senza variabili d'ambiente → usa `MockCalendarService`.
  - Impostando `VITE_API_BASE_URL=http://...` in `.env.local` → usa `HttpCalendarService`.

## Funzionalità incluse nel POC

1. **Vista Work Week (Lun–Ven)** stile Teams con click rapido sugli slot orari e gestione sovrapposizioni.
2. **Dashboard Strategica AI** in testata (meeting ad alto valore, deleghe pronte, declinati per ridondanza, avvisi logistici).
3. **Filtro Eventi**: switch immediato tra *"Solo eventi a cui partecipo"* e *"Mostra anche rifiutati dall'AI"*.
4. **Centro Notifiche AI**: inviti pre-analizzati con score e azione consigliata.
5. **Creazione Evento**:
   - Data e orario, Interna/Esterna, Titolo, Descrizione/Argomento, Ambito (`FINANCE`, `TECH`, `LEGAL`, ecc.), Commessa esterna tipo **Paprika**, Luogo (`Online` con generatore link Teams oppure `Presenza`), Ricorrenza.
   - Selezione **Partecipanti singoli** o **Gruppi/Team** con **anteprima live AI** che calcola la priorità del meeting e rimuove in automatico i profili ridondanti o fuori ambito.
6. **Dettaglio Evento & Azioni Ricevente**:
   - Motivazione sintetica AI (*perché sei stato scelto o escluso*) + i Driver Decisionali (Stakeholder/Gerarchia, Ridondanza Team, Competenze & Autonomia, Disponibilità, Opportunità crescita Junior).
   - **Delega Intelligente** con 1 click (inclusa evidenza opportunità Junior).
   - **Declinazione Garbata + Richiesta Verbale** con bozza email pronta e personalizzabile.
   - **Suggerimento spostamento / Online** per sedi fisiche distanti (*NTH*).
   - **Conferma o Override utente**: `Approved`, `Tentative` (opinione contrastante con nota), `Declined`.
