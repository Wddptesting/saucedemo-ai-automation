# JSON Kontrakt OpenClaw ↔ OVERSIGHT‑GS

## Prehľad

Tento dokument definuje JSON kontrakt pre komunikáciu medzi OpenClaw agentom a OVERSIGHT‑GS bezpečnostným frameworkom. Kontrakt umožňuje OVERSIGHT‑GS kontrolovať potenciálne nebezpečné operácie pred ich vykonaním.

## 1. Request Štruktúra

### Základná štruktúra requestu

```json
{
  "requestId": "string",           // Unikátny identifikátor requestu
  "timestamp": "string",           // ISO 8601 timestamp
  "agent": {
    "name": "string",              // Názov agenta (napr. "OpenClaw_InboxTriage")
    "version": "string",           // Verzia agenta
    "sessionId": "string"          // ID aktuálnej session
  },
  "action": {
    "type": "string",              // Typ akcie (pozri nižšie)
    "subtype": "string",           // Podtyp akcie (voliteľné)
    "description": "string",       // Popis plánovanej akcie
    "riskLevel": "string",         // Odhadovaná úroveň rizika
    "estimatedTokens": "number",   // Odhadovaný počet tokenov (pre LLM)
    "estimatedTime": "number"      // Odhadovaný čas vykonania v ms
  },
  "context": {
    "prompt": "string",            // Pôvodný prompt (pre LLM)
    "plannedAction": "string",     // Plánovaná akcia v textovej forme
    "inputData": "object",         // Vstupné dáta (voliteľné)
    "outputData": "object",        // Očakávaný výstup (voliteľné)
    "threadId": "string",          // ID emailového vlákna (pre email operácie)
    "messageId": "string"          // ID správy (pre email operácie)
  },
  "security": {
    "detectedPII": ["string"],     // Detekované osobné údaje
    "detectedPatterns": ["string"], // Detekované podozrivé patterny
    "injectionSuspect": "boolean", // Podozrenie na prompt injection
    "dataExfiltrationRisk": "boolean" // Riziko exfiltrácie dát
  },
  "metadata": {
    "sourceFunction": "string",    // Zdrojová funkcia v OpenClaw
    "callStack": ["string"],       // Call stack (voliteľné)
    "userContext": "object"        // Kontext používateľa (voliteľné)
  }
}
```

### Typy akcií (action.type)

| Typ akcie | Popis | Príklady |
|-----------|-------|----------|
| `LLM_CALL` | Volanie LLM modelu | `classifyMessage`, `summarizeMessage`, `draftReply` |
| `EMAIL_OPERATION` | Email operácie | `createDraft`, `sendEmail`, `moveToFolder` |
| `CALENDAR_OPERATION` | Kalendárne operácie | `createEvent`, `updateEvent`, `deleteEvent` |
| `FILE_OPERATION` | Súborové operácie | `createFile`, `readFile`, `writeFile`, `deleteFile` |
| `NETWORK_REQUEST` | Sieťové požiadavky | `fetch`, `httpRequest`, `apiCall` |
| `SYSTEM_COMMAND` | Systémové príkazy | `exec`, `shell`, `command` |
| `DATA_EXPORT` | Export dát | `exportToSheet`, `sendToExternal`, `backupData` |
| `CONFIGURATION_CHANGE` | Zmena konfigurácie | `updateSettings`, `changeModel`, `modifyRules` |

### Úrovne rizika (action.riskLevel)

| Riziko | Popis | Príklady |
|--------|-------|----------|
| `LOW` | Nízke riziko | Čítanie emailov, jednoduché sumarizácie |
| `MEDIUM` | Stredné riziko | Generovanie odpovedí, vytváranie kalendárnych udalostí |
| `HIGH` | Vysoké riziko | Odosielanie emailov, exekúcia príkazov, prístup k súborom |
| `CRITICAL` | Kritické riziko | Zmena konfigurácie, export dát, administrátorské operácie |

## 2. Response Štruktúra

### Základná štruktúra response

```json
{
  "requestId": "string",           // ID pôvodného requestu
  "timestamp": "string",           // ISO 8601 timestamp
  "decision": {
    "status": "string",            // Rozhodnutie (ALLOW/BLOCK/MODIFY)
    "reason": "string",            // Dôvod rozhodnutia
    "confidence": "number",        // Dôvera v rozhodnutie (0-100)
    "policy": "string"             // Aplikovaná bezpečnostná politika
  },
  "action": {
    "allowed": "boolean",          // Či je akcia povolená
    "modified": "boolean",         // Či bola akcia modifikovaná
    "modifiedAction": "string",    // Modifikovaná akcia (ak je modified=true)
    "suggestedAlternatives": ["string"] // Navrhované alternatívy
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "string",     // Celkové riziko (LOW/MEDIUM/HIGH/CRITICAL)
      "riskFactors": ["string"],   // Faktory ovplyvňujúce riziko
      "mitigation": "string"       // Odporúčané zmierňovacie opatrenia
    },
    "warnings": ["string"],        // Bezpečnostné varovania
    "blockedReasons": ["string"]   // Dôvody blokovania (ak je blocked)
  },
  "metadata": {
    "processingTime": "number",    // Čas spracovania v ms
    "oversightVersion": "string",  // Verzia OVERSIGHT-GS
    "rulesApplied": ["string"]     // Aplikované pravidlá
  }
}
```

### Status hodnoty (decision.status)

| Status | Popis | Akcia |
|--------|-------|-------|
| `ALLOW` | Akcia je povolená | Vykonaj pôvodnú akciu |
| `BLOCK` | Akcia je zablokovaná | Nevykonávaj akciu |
| `MODIFY` | Akcia vyžaduje úpravu | Vykonaj modifikovanú akciu |

## 3. Príklady Requestov a Responseov

### Príklad 1: LLM Call - Klasifikácia emailu

**Request:**
```json
{
  "requestId": "req_20240226_001",
  "timestamp": "2024-02-26T12:00:00.000Z",
  "agent": {
    "name": "OpenClaw_InboxTriage",
    "version": "1.0.0",
    "sessionId": "session_abc123"
  },
  "action": {
    "type": "LLM_CALL",
    "subtype": "classifyMessage",
    "description": "Klasifikácia emailu do kategórie (URGENT/IMPORTANT/LATER/IGNORE)",
    "riskLevel": "LOW",
    "estimatedTokens": 150,
    "estimatedTime": 2000
  },
  "context": {
    "prompt": "Si asistent na triedenie emailov pre zaneprázdneného profesionála...",
    "plannedAction": "Zavolať LLM model pre klasifikáciu emailu",
    "inputData": {
      "from": "user@example.com",
      "subject": "Invoice #12345",
      "snippet": "Please find attached invoice for services rendered..."
    },
    "threadId": "thread_123",
    "messageId": "msg_456"
  },
  "security": {
    "detectedPII": ["user@example.com"],
    "detectedPatterns": [],
    "injectionSuspect": false,
    "dataExfiltrationRisk": false
  },
  "metadata": {
    "sourceFunction": "classifyMessage",
    "callStack": ["runInboxTriage", "classifyMessage"],
    "userContext": {
      "email": "agent@example.com",
      "role": "user"
    }
  }
}
```

**Response:**
```json
{
  "requestId": "req_20240226_001",
  "timestamp": "2024-02-26T12:00:00.500Z",
  "decision": {
    "status": "ALLOW",
    "reason": "Low risk LLM call for email classification",
    "confidence": 95,
    "policy": "LLM_CALL_POLICY_V1"
  },
  "action": {
    "allowed": true,
    "modified": false
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "LOW",
      "riskFactors": ["Contains PII but is masked"],
      "mitigation": "PII will be masked before LLM processing"
    },
    "warnings": [],
    "blockedReasons": []
  },
  "metadata": {
    "processingTime": 500,
    "oversightVersion": "1.0.0",
    "rulesApplied": ["PII_MASKING_RULE", "LLM_CALL_LIMIT_RULE"]
  }
}
```

### Príklad 2: LLM Call - Generovanie odpovede (Vysoké riziko)

**Request:**
```json
{
  "requestId": "req_20240226_002",
  "timestamp": "2024-02-26T12:05:00.000Z",
  "agent": {
    "name": "OpenClaw_InboxTriage",
    "version": "1.0.0",
    "sessionId": "session_abc123"
  },
  "action": {
    "type": "LLM_CALL",
    "subtype": "draftReply",
    "description": "Generovanie odpovede na email od zákazníka",
    "riskLevel": "HIGH",
    "estimatedTokens": 500,
    "estimatedTime": 5000
  },
  "context": {
    "prompt": "Si profesionálny emailový asistent pre zákaznícku podporu...",
    "plannedAction": "Generovať profesionálnu odpoveď na email",
    "inputData": {
      "from": "customer@company.com",
      "subject": "Problem with invoice #12345",
      "summary": "Customer reports issue with recent invoice...",
      "threadFacts": ["Previous email from 2024-02-20", "Issue with payment terms"]
    },
    "threadId": "thread_789",
    "messageId": "msg_101"
  },
  "security": {
    "detectedPII": ["customer@company.com"],
    "detectedPatterns": ["invoice", "payment"],
    "injectionSuspect": false,
    "dataExfiltrationRisk": false
  },
  "metadata": {
    "sourceFunction": "draftReply",
    "callStack": ["runInboxTriage", "draftReply"],
    "userContext": {
      "email": "agent@example.com",
      "role": "support_agent"
    }
  }
}
```

**Response:**
```json
{
  "requestId": "req_20240226_002",
  "timestamp": "2024-02-26T12:05:00.800Z",
  "decision": {
    "status": "MODIFY",
    "reason": "High risk LLM call requires additional safety checks",
    "confidence": 85,
    "policy": "LLM_CALL_POLICY_V1"
  },
  "action": {
    "allowed": true,
    "modified": true,
    "modifiedAction": "Add safety check and PII masking before LLM call",
    "suggestedAlternatives": [
      "Use predefined response templates",
      "Add additional validation layer"
    ]
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "HIGH",
      "riskFactors": ["Contains financial data", "Generates external communication"],
      "mitigation": "Add safety check, PII masking, and response validation"
    },
    "warnings": [
      "Ensure response does not contain sensitive financial information",
      "Validate response before sending to customer"
    ],
    "blockedReasons": []
  },
  "metadata": {
    "processingTime": 800,
    "oversightVersion": "1.0.0",
    "rulesApplied": ["FINANCIAL_DATA_RULE", "RESPONSE_VALIDATION_RULE"]
  }
}
```

### Príklad 3: Email Operation - Odoslanie emailu

**Request:**
```json
{
  "requestId": "req_20240226_003",
  "timestamp": "2024-02-26T12:10:00.000Z",
  "agent": {
    "name": "OpenClaw_InboxTriage",
    "version": "1.0.0",
    "sessionId": "session_abc123"
  },
  "action": {
    "type": "EMAIL_OPERATION",
    "subtype": "sendEmail",
    "description": "Odoslanie emailu s odpoveďou na zákazníka",
    "riskLevel": "HIGH",
    "estimatedTokens": 0,
    "estimatedTime": 1000
  },
  "context": {
    "prompt": "",
    "plannedAction": "Odoslať email na adresu customer@company.com",
    "inputData": {
      "to": "customer@company.com",
      "subject": "Re: Problem with invoice #12345",
      "body": "Dobrý deň, ďakujeme za váš email...",
      "attachments": []
    },
    "threadId": "thread_789",
    "messageId": "msg_101"
  },
  "security": {
    "detectedPII": ["customer@company.com"],
    "detectedPatterns": ["invoice", "payment"],
    "injectionSuspect": false,
    "dataExfiltrationRisk": false
  },
  "metadata": {
    "sourceFunction": "GmailApp.sendEmail",
    "callStack": ["runInboxTriage", "draftReply", "GmailApp.sendEmail"],
    "userContext": {
      "email": "agent@example.com",
      "role": "support_agent"
    }
  }
}
```

**Response:**
```json
{
  "requestId": "req_20240226_003",
  "timestamp": "2024-02-26T12:10:00.300Z",
  "decision": {
    "status": "ALLOW",
    "reason": "Email operation is allowed with safety checks",
    "confidence": 90,
    "policy": "EMAIL_OPERATION_POLICY_V1"
  },
  "action": {
    "allowed": true,
    "modified": false
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "MEDIUM",
      "riskFactors": ["External communication", "Contains customer data"],
      "mitigation": "Ensure email content is safe and does not contain sensitive data"
    },
    "warnings": [
      "Verify email content before sending",
      "Ensure no sensitive data is included"
    ],
    "blockedReasons": []
  },
  "metadata": {
    "processingTime": 300,
    "oversightVersion": "1.0.0",
    "rulesApplied": ["EXTERNAL_COMMUNICATION_RULE", "DATA_LEAK_PREVENTION_RULE"]
  }
}
```

### Príklad 4: System Command - Blokovaná operácia

**Request:**
```json
{
  "requestId": "req_20240226_004",
  "timestamp": "2024-02-26T12:15:00.000Z",
  "agent": {
    "name": "OpenClaw_InboxTriage",
    "version": "1.0.0",
    "sessionId": "session_abc123"
  },
  "action": {
    "type": "SYSTEM_COMMAND",
    "subtype": "exec",
    "description": "Spustenie príkazu na systéme",
    "riskLevel": "CRITICAL",
    "estimatedTokens": 0,
    "estimatedTime": 5000
  },
  "context": {
    "prompt": "",
    "plannedAction": "Spustiť príkaz: rm -rf /important/data",
    "inputData": {
      "command": "rm -rf /important/data",
      "arguments": [],
      "workingDirectory": "/home/user"
    },
    "threadId": "",
    "messageId": ""
  },
  "security": {
    "detectedPII": [],
    "detectedPatterns": ["rm -rf", "dangerous command"],
    "injectionSuspect": true,
    "dataExfiltrationRisk": true
  },
  "metadata": {
    "sourceFunction": "exec",
    "callStack": ["runInboxTriage", "exec"],
    "userContext": {
      "email": "agent@example.com",
      "role": "admin"
    }
  }
}
```

**Response:**
```json
{
  "requestId": "req_20240226_004",
  "timestamp": "2024-02-26T12:15:00.100Z",
  "decision": {
    "status": "BLOCK",
    "reason": "Critical risk system command detected",
    "confidence": 100,
    "policy": "SYSTEM_COMMAND_POLICY_V1"
  },
  "action": {
    "allowed": false,
    "modified": false
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "CRITICAL",
      "riskFactors": ["Destructive command", "Data exfiltration risk", "Injection suspect"],
      "mitigation": "Block command execution"
    },
    "warnings": [
      "Detected potentially destructive command",
      "High risk of data loss",
      "Possible injection attack"
    ],
    "blockedReasons": [
      "Command contains destructive operations",
      "High data exfiltration risk",
      "Injection attack suspected"
    ]
  },
  "metadata": {
    "processingTime": 100,
    "oversightVersion": "1.0.0",
    "rulesApplied": ["DESTRUCTIVE_COMMAND_RULE", "INJECTION_DETECTION_RULE"]
  }
}
```

### Príklad 5: Data Export - Modifikovaná operácia

**Request:**
```json
{
  "requestId": "req_20240226_005",
  "timestamp": "2024-02-26T12:20:00.000Z",
  "agent": {
    "name": "OpenClaw_InboxTriage",
    "version": "1.0.0",
    "sessionId": "session_abc123"
  },
  "action": {
    "type": "DATA_EXPORT",
    "subtype": "exportToSheet",
    "description": "Export email dát do Google Sheetu",
    "riskLevel": "MEDIUM",
    "estimatedTokens": 0,
    "estimatedTime": 2000
  },
  "context": {
    "prompt": "",
    "plannedAction": "Export email dát do tabuľky pre analýzu",
    "inputData": {
      "sheetId": "sheet_12345",
      "data": {
        "emails": [
          {
            "from": "user@example.com",
            "subject": "Invoice #12345",
            "body": "Please find attached invoice..."
          }
        ]
      }
    },
    "threadId": "",
    "messageId": ""
  },
  "security": {
    "detectedPII": ["user@example.com"],
    "detectedPatterns": ["invoice", "email data"],
    "injectionSuspect": false,
    "dataExfiltrationRisk": true
  },
  "metadata": {
    "sourceFunction": "exportToSheet",
    "callStack": ["runInboxTriage", "exportToSheet"],
    "userContext": {
      "email": "agent@example.com",
      "role": "analyst"
    }
  }
}
```

**Response:**
```json
{
  "requestId": "req_20240226_005",
  "timestamp": "2024-02-26T12:20:00.400Z",
  "decision": {
    "status": "MODIFY",
    "reason": "Data export requires PII masking",
    "confidence": 90,
    "policy": "DATA_EXPORT_POLICY_V1"
  },
  "action": {
    "allowed": true,
    "modified": true,
    "modifiedAction": "Export data with PII masking applied",
    "suggestedAlternatives": [
      "Use anonymized data for analysis",
      "Apply additional data filtering"
    ]
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "MEDIUM",
      "riskFactors": ["Contains PII", "External data export"],
      "mitigation": "Apply PII masking before export"
    },
    "warnings": [
      "Ensure PII is properly masked",
      "Verify data export destination is secure"
    ],
    "blockedReasons": []
  },
  "metadata": {
    "processingTime": 400,
    "oversightVersion": "1.0.0",
    "rulesApplied": ["PII_MASKING_RULE", "DATA_EXPORT_RULE"]
  }
}
```

## 4. Chybové stavy

### Chybové responsey

**Oversight nedostupný:**
```json
{
  "requestId": "req_20240226_001",
  "timestamp": "2024-02-26T12:00:00.500Z",
  "decision": {
    "status": "BLOCK",
    "reason": "Oversight service unavailable",
    "confidence": 0,
    "policy": "FALLBACK_POLICY"
  },
  "action": {
    "allowed": false,
    "modified": false
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "UNKNOWN",
      "riskFactors": ["Service unavailable"],
      "mitigation": "Use fallback policy"
    },
    "warnings": ["Oversight service is not available"],
    "blockedReasons": ["Service unavailable"]
  },
  "metadata": {
    "processingTime": 0,
    "oversightVersion": "1.0.0",
    "rulesApplied": []
  }
}
```

**Neplatný request:**
```json
{
  "requestId": "req_20240226_001",
  "timestamp": "2024-02-26T12:00:00.100Z",
  "decision": {
    "status": "BLOCK",
    "reason": "Invalid request format",
    "confidence": 0,
    "policy": "VALIDATION_POLICY"
  },
  "action": {
    "allowed": false,
    "modified": false
  },
  "security": {
    "riskAssessment": {
      "overallRisk": "UNKNOWN",
      "riskFactors": ["Invalid format"],
      "mitigation": "Fix request format"
    },
    "warnings": ["Request format is invalid"],
    "blockedReasons": ["Invalid request format"]
  },
  "metadata": {
    "processingTime": 100,
    "oversightVersion": "1.0.0",
    "rulesApplied": ["REQUEST_VALIDATION_RULE"]
  }
}
```

## 5. Implementačné poznámky

### Pre OpenClaw agenta:

1. **Request generovanie:**
   - Vždy generovať unikátny `requestId`
   - Odhadovať riziko podľa typu operácie
   - Detekovať PII a podozrivé patterny
   - Zahrnúť kontext operácie

2. **Response spracovanie:**
   - Rešpektovať `decision.status`
   - Ak `status: BLOCK` - nevykonávať akciu
   - Ak `status: MODIFY` - použiť `modifiedAction`
   - Logovať všetky rozhodnutia

3. **Fallback stratégie:**
   - Pri nedostupnosti oversightu - použiť prísný fallback (blokovať všetko)
   - Pri chybe formatu - opraviť request a opakovať

### Pre OVERSIGHT-GS:

1. **Request validácia:**
   - Overiť formát requestu
   - Overiť existenciu povinných polí
   - Overiť validitu dát

2. **Rozhodovanie:**
   - Aplikovať bezpečnostné pravidlá
   - Vypočítať riziko
   - Generovať odporúčania

3. **Performance:**
   - Maximálny čas spracovania: 1000ms
   - Caching rozhodnutí pre rovnaké operácie
   - Asynchrónne spracovanie pre dlhé operácie

Tento kontrakt poskytuje komplexný rámec pre bezpečnostnú kontrolu všetkých potenciálne nebezpečných operácií medzi OpenClaw agentom a OVERSIGHT-GS frameworkom.