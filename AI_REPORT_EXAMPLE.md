# 🛡️ AI Bug Report - marec 7, 2026, 10:42

## ❌ Problém 1: should complete full purchase flow from login to order success

**Závažnosť:** Kritická

### Popis chyby
TimeoutError: locator.click: Timeout 5000ms exceeded. Waiting for element to be clickable: locator('[data-test="login-button"]'). This element stale: <input type="submit" class="submit-button btn_action" data-test="login-button" id="login-button" name="login-button" value="Login"/>. This usually means that page has been navigated to a new URL after the previous locator assertion. This can be fixed by either asserting on a parent or ancestor element in the chain, or by navigating to the original URL.

### Kroky na reprodukciu
- 1. Prejsť na prihlasovaciu stránku
- 2. Zadať prihlasovacie údaje
- 3. Kliknúť na tlačidlo prihlásiť

### 💡 AI Odporúčanie
> **Poznámka:** Toto odporúčanie vyžaduje manuálnu analýzu.
> 
> **Možné príčiny:**
> - Neplatné prihlasovacie údaje alebo uzamknutý účet
> - Chybné vyplnenie formulára
> - Problémy s načítaním stránky alebo elementov
> - Sieťové alebo serverové chyby
> 
> **Odporúčané kroky na riešenie:**
> 1. Skontrolujte prihlasovacie údaje
> 2. Overte stav účtu (či nie je uzamknutý)
> 3. Skontrolujte sieťové pripojenie
> 4. Overte, či sú všetky potrebné elementy na stránke
> 5. Skontrolujte konzolu prehliadača pre JavaScript chyby
> 6. V prípade potreby kontaktujte vývojársky tím

---

## ❌ Problém 2: should show error message for locked_out_user

**Závažnosť:** Stredná

### Popis chyby
AssertionError: expect(received).toBe(expected) // Object.is equality

Expected: "Epic sadface: Sorry, this user has been locked out."
Received: "Epic sadface: Username and password do not match any user in this service."

### Kroky na reprodukciu
- 1. Prejsť na prihlasovaciu stránku
- 2. Zadať prihlasovacie údaje
- 3. Kliknúť na tlačidlo prihlásiť

### 💡 AI Odporúčanie
> **Poznámka:** Toto odporúčanie vyžaduje manuálnu analýzu.
> 
> **Možné príčiny:**
> - Neplatné prihlasovacie údaje alebo uzamknutý účet
> - Chybné vyplnenie formulára
> - Problémy s načítaním stránky alebo elementov
> - Sieťové alebo serverové chyby
> 
> **Odporúčané kroky na riešenie:**
> 1. Skontrolujte prihlasovacie údaje
> 2. Overte stav účtu (či nie je uzamknutý)
> 3. Skontrolujte sieťové pripojenie
> 4. Overte, či sú všetky potrebné elementy na stránke
> 5. Skontrolujte konzolu prehliadača pre JavaScript chyby
> 6. V prípade potreby kontaktujte vývojársky tím

---

### 📊 Štatistika
- **Celkový počet chýb:** 2
- **Kritické chyby:** 1
- **Stredne závažné chyby:** 1

### 🤖 Generované AI nástrojom
*Tento report bol automaticky vygenerovaný na základe výsledkov testovania.*