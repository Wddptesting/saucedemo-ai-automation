# Najlepšie miesto na Oversight Hook

## Prehľad LLM volaní v OpenClaw

Na základe analýzy kódu `Kód.js` (VS_code_cline projekt) identifikujem nasledujúce kritické body, kde sa volajú LLM modely:

### 1. Hlavné LLM wrapper funkcie

**Súbory:** `Kód.js`
**Funkcie:**
- `callAi()` - Groq API wrapper
- `callGemini()` - Google Gemini API wrapper  
- `callOpenAI()` - OpenAI API wrapper

### 2. Globálna premenná CALL_AI_IMPL

**Súbor:** `Kód.js`
**Premenná:** `var CALL_AI_IMPL = callAiWithRateLimiting;`

Toto je **HLAVNÝ SWITCH** pre všetky LLM volania v pipeline.

### 3. Konkrétne miesta volania LLM v pipeline

**Súbor:** `Kód.js`
**Funkcie, ktoré volajú LLM:**
- `classifyMessage()` - triedenie emailov (volá `CALL_AI_IMPL`)
- `summarizeMessage()` - sumarizácia obsahu (volá `CALL_AI_IMPL`)
- `enrichWithThreadContext()` - kontextové rozšírenie (volá `CALL_AI_IMPL`)
- `draftReply()` - generovanie odpovedí (volá `CALL_AI_IMPL`)
- `safetyCheckDraft()` - kontrola kvality (volá `CALL_AI_IMPL`)
- `evaluateDraftQuality()` - hodnotenie kvality (volá `CALL_AI_IMPL`)
- `detectActionFromEmail()` - detekcia akcií (volá `CALL_AI_IMPL`)
- `analyzePhishingLink_()` - analýza phishingu (volá `CALL_AI_IMPL`)

## Najvhodnejšie miesto pre Oversight Hook

### **REKOMENDÁCIA: Wrapper okolo CALL_AI_IMPL**

**Presná poloha:** `Kód.js`, riadok 35 (po funkcii `callAiWithRateLimiting`)

**Dôvody pre túto voľbu:**

1. **Univerzálnosť** - Všetky LLM volania prechádzajú cez `CALL_AI_IMPL`
2. **Jednoduchosť** - Stačí upraviť jedno miesto
3. **Bezpečnosť** - Kontrola pred každým LLM volaním
4. **Flexibilita** - Možnosť filtrovať podľa promptu, modelu, frekvencie

### **Implementačný návrh**

```javascript
// ============================================
// OVERSIGHT HOOK - Pridaj TU
// ============================================
var OVERSIGHT_CONFIG = {
  endpoint: 'https://your-oversight-endpoint.com/check',
  apiKey: getScriptProp('OVERSIGHT_API_KEY'),
  enabled: true,
  timeout: 5000, // 5 sekúnd
  maxRetries: 2
};

function callAiWithOversight(prompt) {
  // 1. OVERSIGHT CHECK
  if (OVERSIGHT_CONFIG.enabled) {
    var oversightResult = checkWithOversight(prompt);
    
    if (!oversightResult.approved) {
      Logger.log('⚠️ OVERSIGHT BLOCKED: ' + oversightResult.reason);
      throw new Error('Oversight rejected request: ' + oversightResult.reason);
    }
    
    Logger.log('✅ OVERSIGHT APPROVED: ' + oversightResult.action);
  }
  
  // 2. RATE LIMITING (existujúce)
  var now = Date.now();
  var timeSinceLastCall = now - RATE_LIMITER.lastCallTime;
  
  if (timeSinceLastCall < RATE_LIMITER.minDelay) {
    var waitTime = RATE_LIMITER.minDelay - timeSinceLastCall;
    Logger.log('⏱️ Rate limiting: čakám ' + waitTime + 'ms pred ďalším API callom');
    Utilities.sleep(waitTime);
  }
  
  RATE_LIMITER.lastCallTime = Date.now();
  RATE_LIMITER.requestCount++;
  
  Logger.log('📡 API Call #' + RATE_LIMITER.requestCount + ' - Groq');
  
  return callAi(prompt);
}

function checkWithOversight(prompt) {
  try {
    var payload = {
      prompt: prompt,
      agent: 'OpenClaw_InboxTriage',
      timestamp: new Date().toISOString(),
      context: {
        function: 'LLM_call',
        risk_level: estimateRiskLevel(prompt)
      }
    };
    
    var options = {
      method: 'post',
      contentType: 'application/json',
      headers: {
        'Authorization': 'Bearer ' + OVERSIGHT_CONFIG.apiKey,
        'X-Request-ID': Utilities.getUuid()
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
      timeout: OVERSIGHT_CONFIG.timeout
    };
    
    var response = UrlFetchApp.fetch(OVERSIGHT_CONFIG.endpoint, options);
    var result = JSON.parse(response.getContentText());
    
    return {
      approved: result.approved || false,
      reason: result.reason || 'Unknown',
      action: result.action || 'blocked'
    };
    
  } catch (error) {
    Logger.log('❌ OVERSIGHT ERROR: ' + error.message);
    
    // Fallback policy - môžeš zvoliť:
    // 1. Blokovať všetko pri chybe oversightu
    // 2. Pustiť všetko pri chybe oversightu
    // 3. Pustiť len nízko-rizikové operácie
    
    return {
      approved: false, // Prísný fallback - blokovať pri chybe
      reason: 'Oversight service unavailable: ' + error.message,
      action: 'blocked'
    };
  }
}

function estimateRiskLevel(prompt) {
  var lowerPrompt = prompt.toLowerCase();
  
  // Vysoké riziko
  if (lowerPrompt.includes('password') || 
      lowerPrompt.includes('secret') || 
      lowerPrompt.includes('token') ||
      lowerPrompt.includes('api_key') ||
      lowerPrompt.includes('private_key')) {
    return 'HIGH';
  }
  
  // Stredné riziko
  if (lowerPrompt.includes('email') ||
      lowerPrompt.includes('phone') ||
      lowerPrompt.includes('address') ||
      lowerPrompt.includes('invoice')) {
    return 'MEDIUM';
  }
  
  // Nízke riziko
  return 'LOW';
}
// ============================================
```

### **Alternatívne miesta (menej vhodné)**

#### 1. Wrapper okolo jednotlivých LLM funkcií
**Poloha:** Pred každým `callAi()`, `callGemini()`, `callOpenAI()`
**Nevýhody:**
- Nutnosť upravovať viacero miest
- Riziko vynechania niektorého volania
- Komplikovanejšia údržba

#### 2. Hook v hlavnom pipeline loop
**Poloha:** V `runInboxTriage()` pred každým volaním agent funkcie
**Nevýhody:**
- Nie všetky LLM volania prechádzajú hlavným loopom
- Niektoré funkcie volajú LLM priamo
- Zložitejšia implementácia

#### 3. Wrapper okolo CALL_AI_IMPL funkcie
**Poloha:** Nahradenie `var CALL_AI_IMPL = callAiWithRateLimiting;`
**Výhody:**
- Upraviť len jedno miesto
- Zachovať existujúcu rate limiting logiku
- Jednoduchšia implementácia

## Aktuálny stav v kóde

### **Čo sa momentálne deje:**

1. **Rate Limiting** - Funkcia `callAiWithRateLimiting()` zabezpečuje:
   - Minimálnu pauzu 2 sekundy medzi volaniami
   - Počítadlo všetkých API volaní
   - Exponenciálny backoff pri rate limit chybách

2. **Model Switching** - V `runDualAgentTest()` sa dynamicky prepína:
   ```javascript
   var CALL_AI_IMPL_backup = CALL_AI_IMPL;
   CALL_AI_IMPL = callAi;        // Pre Groq
   // ... vykonanie operácií ...
   CALL_AI_IMPL = callGemini;    // Pre Gemini
   CALL_AI_IMPL = CALL_AI_IMPL_backup; // Spätné nastavenie
   ```

3. **Global Switch** - Všetky LLM volania v pipeline prechádzajú cez:
   ```javascript
   var aiResponse = CALL_AI_IMPL(prompt);
   ```

## Implementačný plán

### **Krok 1: Pridať oversight wrapper**
- Vložiť kód medzi riadky 35-45 v `Kód.js`
- Nahradiť `var CALL_AI_IMPL = callAiWithRateLimiting;` za `var CALL_AI_IMPL = callAiWithOversight;`

### **Krok 2: Konfigurácia**
- Pridať `OVERSIGHT_API_KEY` do script properties
- Nastaviť endpoint oversight služby

### **Krok 3: Testovanie**
- Testovať s rôznymi promptami
- Overiť blokovanie vysokorizikových operácií
- Overiť fallback pri nedostupnosti oversightu

### **Krok 4: Monitorovanie**
- Logovanie všetkých oversight rozhodnutí
- Monitorovanie výkonu a latencie
- Prípadné ladenie risk assessment logiky

## Výhody navrhovaného riešenia

1. **Minimálna zmena kódu** - Stačí upraviť jedno miesto
2. **Univerzálna ochrana** - Všetky LLM volania sú kontrolované
3. **Flexibilná politika** - Možnosť definovať rôzne pravidlá pre rôzne typy operácií
4. **Bezpečný fallback** - Jasná stratégia pri nedostupnosti oversightu
5. **Monitorovateľnosť** - Kompletné logovanie všetkých rozhodnutí
6. **Rozširiteľnosť** - Ľahké pridanie nových kontrol a pravidiel

Toto riešenie poskytuje komplexnú ochranu pred nebezpečnými LLM operáciami zatiaľ čo zachováva flexibilitu a výkon existujúceho systému.