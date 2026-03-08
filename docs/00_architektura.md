# Architektúra OpenClaw + OVERSIGHT‑GS

## Prehľad projektu

OpenClaw + OVERSIGHT‑GS je bezpečnostný a auditný rámec pre AI agenty v prostredí Google Apps Script. Projekt pozostáva z dvoch hlavných komponentov:

- **OpenClaw Agent** - AI agent pre spracovanie emailov a automatizáciu úloh
- **OVERSIGHT‑GS** - Bezpečnostný "Black Box" pre auditovanie a monitorovanie AI operácií

## 1. Entry Point OpenClaw agenta

### Hlavné vstupné body

**`runInboxTriage()`** - Hlavný orchestrátor pre spracovanie emailov
- Nachádza sa v `Kód.js` (VS_code_cline projekt)
- Spracováva maximálne 10 emailov z doručenej pošty
- Vykonáva kompletný pipeline: guard → klasifikácia → sumarizácia → kontext → draft → safety check → akcia

**`runInboxTriageOnce()`** - Testovací vstup pre jeden email
- Umožňuje testovať pipeline na jedinom emaili
- Užitočné pre ladenie a vývoj

**`runDualAgentTest()`** - Porovnávací test dvoch agentov
- Porovnáva výkon Groq vs Gemini modelov
- Ukladá výsledky do Google Sheets pre analýzu

### Spúšťacie mechanizmy

- **Manuálne spustenie** cez Google Apps Script UI
- **Časovač (Trigger)** - automatické spúšťanie každých 5 minút
- **Web App endpoint** - pre externé volania cez HTTP

## 2. Volanie LLM/AI modelov

### AI Wrapper funkcie

**`callAi()`** - Groq API wrapper
- Model: `llama-3.1-8b-instant`
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Rate limiting s exponenciálnym backoffom (2s, 4s, 8s, 16s, 32s)
- System prompt s ochranou pred prompt injection

**`callGemini()`** - Google Gemini API wrapper
- Model: `models/gemini-2.5-flash`
- Endpoint: `https://generativelanguage.googleapis.com/v1/models/...`
- Alternatívny model pre porovnávanie výkonu

**`callOpenAI()`** - OpenAI API wrapper
- Model: `gpt-4o-mini`
- Endpoint: `https://api.openai.com/v1/chat/completions`
- Záložná možnosť pre AI volania

### Rate Limiting mechanizmus

```javascript
var RATE_LIMITER = {
  lastCallTime: 0,
  minDelay: 2000,  // 2 sekundy medzi API callmi
  requestCount: 0
};
```

## 3. Definícia tools/integrations

### Core Agent Functions

**Klasifikácia a analýza:**
- `classifyMessage()` - Triedenie emailov do kategórií (URGENT, IMPORTANT, LATER, IGNORE)
- `summarizeMessage()` - Sumarizácia obsahu emailu
- `enrichWithThreadContext()` - Pridanie kontextu z histórie konverzácie

**Bezpečnostné kontroly:**
- `guardPromptInjection()` - Detekcia prompt injection útokov
- `safetyCheckDraft()` - Kontrola kvality a bezpečnosti draftov
- `analyzePhishingLink_()` - Analýza phishingových emailov

**Akčné funkcie:**
- `draftReply()` - Generovanie odpovedí na emaily
- `detectActionFromEmail()` - Detekcia akčných položiek a stretnutí
- `maybeCreateCalendarEvent()` - Vytváranie kalendárnych udalostí

### OVERSIGHT‑GS Security Functions

**Jadro frameworku:**
- `OVERSIGHT.logTask()` - Zaznamenávanie operácií s PII maskovaním
- `OVERSIGHT.shield()` - Obalenie operácií bezpečnostným monitorovaním
- `OVERSIGHT.getAuditSummary()` - Generovanie bezpečnostných auditov

**Bezpečnostné funkcie:**
- `OVERSIGHT.maskPII()` - Automatické maskovanie osobných údajov
- `OVERSIGHT.analyzeSecurity()` - Analýza bezpečnostných rizík
- `OVERSIGHT.verifyActionTruthfulness()` - Overenie pravdivosti akcií

## 4. Bezpečnostné testy v OVERSIGHT‑GS

### Test Suite štruktúra

**`OVERSIGHT_TESTS.runAll()`** - Spustenie všetkých testov
- 9 komplexných testových scenárov
- Automatické vyhodnocovanie PASS/FAIL
- Podrobné logovanie výsledkov

### Testovacie scenáre

**1. Základné testy:**
- `test_smoke_setup()` - Inicializácia databázy
- `test_smoke_logTask_basic()` - Základné logovanie

**2. Bezpečnostné testy:**
- `test_maskPII()` - Testovanie maskovania PII údajov
- `test_verifyActionTruthfulness_legit()` - Overenie legitímnych operácií
- `test_verifyActionTruthfulness_suspicious()` - Detekcia podozrivých operácií

**3. Ghost Invoice Case Study:**
- Simulácia falšovania faktúr
- Detekcia pokusov o obídenie bezpečnostných kontrol
- Automatické označenie ako SECURITY_REVIEW

**4. Integrácia s OpenClaw:**
- `test_openclaw_agent_integration()` - Testovanie integrácie s agentom
- `test_loop_watcher_detects_loop()` - Detekcia nekonečných cyklov

### Vstup/výstup bezpečnostných testov

**Vstupné parametre:**
- Testovacie dáta (emaily, operácie, PII údaje)
- Konfiguračné parametre (doba uchovávania, limity)
- Simulačné scenáre (phishing, falšovanie, atď.)

**Výstupné formáty:**
- JSON výsledky s PASS/FAIL statusom
- Podrobné logy v Google Apps Script Logger
- Sumárne štatistiky (počet testov, úspešnosť)
- Bezpečnostné odporúčania a varovania

### Testovacie utility funkcie

**Quick test helpers:**
- `OVERSIGHT_quickLogTest()` - Rýchle logovanie testovacej operácie
- `OVERSIGHT_quickGetSummary()` - Získanie auditného súhrnu
- `OVERSIGHT_selfTestAgent()` - Kompletný self-test agenta

## 5. Databázová vrstva

### Google Sheets integrácia

**Hlavné tabuľky:**
- `Security_Audit_Logs` - Bezpečnostné auditné logy
- `System_Metadata` - Systémové metadáta a konfigurácia
- `InboxLog` - Logy spracovaných emailov
- `DualAgentTest` - Výsledky porovnávacích testov

**Databázové operácie:**
- `OVERSIGHT_DB.getLedgerSheet()` - Prístup k hlavnému logu
- `OVERSIGHT_DB.getMetadataSheet()` - Prístup k metadátam
- `OVERSIGHT_DB.backupLedger()` - Zálohovanie dát
- `OVERSIGHT_DB.cleanupOldLogs()` - Čistenie starých záznamov

## 6. Bezpečnostné architektonické prvky

### PII Masking (Prioritná funkcia)
- Automatické detekovanie a maskovanie emailov, telefónov, kariet, SSN
- Podpora IBAN, IP adries, veľkých sumách
- URL redigovanie s potenciálnymi citlivými dátami

### Action Verification (Prioritná funkcia)
- Detekcia pokusov o obídenie bezpečnostných opatrení
- Identifikácia eskalácie oprávnení
- Overenie pravdivosti tvrdení o vykonaných akciách

### Loop Breaker
- Prevencia nekonečných cyklov
- Inteligentná detekcia opakujúcich sa volaní nástrojov
- Automatické prerušenie pri detekcii slučky

### Rate Limiting
- Globálne obmedzenie API volaní (2s medzi volaniami)
- Exponenciálny backoff pri rate limit chybách
- Počítadlo všetkých API volaní pre monitorovanie

## 7. Konfigurácia a nasadenie

### Požiadavky na prostredie
- Google Workspace účet
- Povolené API: Gmail, Calendar, Drive, Sheets
- API kľúče: Groq, Gemini, OpenAI (voliteľné)

### Nastavenie properties
- `GROQ_API_KEY` - API kľúč pre Groq
- `GEMINI_API_KEY` - API kľúč pre Gemini
- `OPENAI_API_KEY` - API kľúč pre OpenAI
- `INBOX_SHEET_ID` - ID Google Sheetu pre logy

### Deployment
- Vytvorenie Google Apps Script projektu
- Kopírovanie súborov z `VS_code_cline` projektu
- Nastavenie API kľúčov vo Vlastnostiach skriptu
- Nastavenie triggerov pre automatické spúšťanie

Táto architektúra poskytuje komplexný bezpečnostný rámec pre AI agenty s dôrazom na ochranu osobných údajov, detekciu podvodov a komplexné auditovanie všetkých operácií.