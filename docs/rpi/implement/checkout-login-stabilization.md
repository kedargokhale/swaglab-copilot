# Implementation: Checkout Login Stabilization (RPI Implement Stage)

**Date:** February 28, 2026  
**Stage:** Implementation Phase  
**Status:** 🔴 BLOCKED - Prerequisites Not Met  
**Based On:** [Plan: Checkout Login Stabilization](../plan/checkout-login-stabilization.md)

---

## PHASE 1: FOUNDATIONAL TRUTH (DISCOVERY)

### Step 1.1: Locate Login & Checkout Test Files

**Objective:** Find the actual test code; confirm it exists.

**Commands Executed:**

```bash
# Search for login test files
find tests/ -name "*login*" -o -name "*auth*" -o -name "*checkout*"

# Search for login tests in all spec files
grep -r "describe.*[Ll]ogin\|describe.*[Cc]heckout" tests/

# List all test files
find tests/ -name "*.spec.js" -o -name "*.spec.ts" -o -name "*.test.js"

# Current directory structure
ls -la tests/
```

**Results:**

```
SEARCH 1: Login/Checkout test files
  Status: ❌ NOT FOUND
  Output: No files matching pattern found

SEARCH 2: Login/Checkout in test content
  Status: ❌ NOT FOUND
  Output: No matches found

SEARCH 3: All test files
  Status: ✅ FOUND (1 file)
  Output: 
    - tests/sample.spec.js (exists; no login/checkout content)

SEARCH 4: tests/ Directory Contents
  Status: ✅ CURRENT STRUCTURE:
    - data/
    - fixtures/
    - pages/
    - sample.spec.js
    - utils/
```

**Finding:**

❌ **Login/Checkout test files do NOT exist in workspace**

- Tests referenced in plan: `tests/checkout/login.spec.ts`, `pages/login.page.ts`
- Current state: Only `tests/sample.spec.js` exists (tests example.com, not login/checkout)
- Page objects: Only `tests/pages/BasePage.js` exists (abstract base only)

**Evidence Summary:**

| Requirement | Status | Evidence |
|-------------|--------|----------|
| Login test spec exists | ❌ NO | find/grep returned 0 results |
| Checkout test spec exists | ❌ NO | find/grep returned 0 results |
| LoginPage object exists | ❌ NO | Only BasePage.js in tests/pages/ |
| CheckoutPage object exists | ❌ NO | Only BasePage.js in tests/pages/ |

---

## BLOCKER ANALYSIS

### Why This Blocks Implementation

**Plan Structure:**
```
Phase 1: Discovery (Steps 1.1 - 1.4)
    ↓ (outputs needed for Phase 2)
Phase 2: Hypothesis Validation (Steps 2.1 - 2.3)
    ↓ (confirms root cause)
Phase 3: Implementation (Steps 3.1 - 3.4)
    ↓ (apply fixes)
Phase 4: Validation (Steps 4.1 - 4.3)
```

**Current Blockers:**

| Step | Requirement | Status | Impact |
|------|-------------|--------|--------|
| Step 1.1 | Locate test files | ❌ FAILED | Cannot extract assertion pattern (Step 1.2) |
| Step 1.2 | Extract error-banner assertion | ❌ BLOCKED | No test file to analyze |
| Step 1.3 | Trace wait strategy | ❌ BLOCKED | No test code to inspect |
| Step 1.4 | Measure baseline flakiness | ❌ BLOCKED | Tests don't exist; can't measure |
| Phase 2 | All hypothesis validation | ❌ BLOCKED | Requires Phase 1 outputs |
| Phase 3 | Code implementation | ❌ BLOCKED | Requires Phase 2 confirmation |

**Test Execution Blocker:**

```bash
# Attempted command:
npm test -- --grep "login"

# Expected status (if tests existed):
PASS tests/checkout/login.spec.ts - 3 tests passed

# Actual status:
No tests matched pattern "login" - 0 tests found
```

---

## CURRENT STATE ASSESSMENT

### What Exists ✅

| Component | File | Status | Details |
|-----------|------|--------|---------|
| Base infrastructure | playwright.config.js | ✅ EXISTS | 76 lines; CLI/local branching |
| Base page object | tests/pages/BasePage.js | ✅ EXISTS | 7 methods; unused in tests |
| Test data | tests/data/testData.js | ✅ EXISTS | URL, user, timeout data |
| Helpers | tests/utils/helpers.js | ✅ EXISTS | wait(), randomString(), getDate() |
| Fixtures | tests/fixtures/fixtures.js | ✅ EXISTS | customTest (not integrated) |
| Sample tests | tests/sample.spec.js | ✅ EXISTS | 3 tests; example.com only |

### What's Missing ❌

| Component | Expected File | Status | Required For |
|-----------|---------------|--------|----------------|
| Login tests | tests/checkout/login.spec.ts | ❌ MISSING | Plan Phases 2, 3, 4 |
| CheckoutPage | pages/login.page.ts | ❌ MISSING | Plan Phases 2, 3, 4 |
| Error-banner selector | (in login test) | ❌ UNKNOWN | Step 1.2 extraction |
| Wait strategy pattern | (in login test) | ❌ UNKNOWN | Step 1.3 analysis |
| Baseline flakiness data | (from test runs) | ❌ UNKNOWN | Step 1.4 measurement |
| Root-cause confirmation | (from Phase 2) | ❌ UNKNOWN | Phase 3 decision |

---

## RESOLUTION REQUIRED

### Option 1: Provide Existing Login/Checkout Tests (RECOMMENDED)

**Action:** Supply or create the login/checkout test files that the plan references.

**Requirements:**
- File: `tests/checkout/login.spec.ts` (or `.js`)
  - Must contain: checkout login flow test(s)
  - Must include: error-banner assertion (to validate flakiness hypothesis)
  - Pattern: `describe('Checkout Login', () => { test(...) })`

- File: `pages/login.page.ts` (or `.js`, or as part of login.spec.ts)
  - Must extend BasePage pattern (or create new page object)
  - Must include: login form submission logic

**Impact:** Enables Phase 1 discovery completion; unblocks Phase 2-4.

**Timeline:** Once files provided, can complete:
- Phase 1 discovery: 30 min
- Phase 2 validation: 60 min  
- Phase 3-4 implementation: 90 min
- **Total: 3-4 hours to complete stabilization**

---

### Option 2: Generate Minimal Test Structure (ALTERNATIVE)

**Action:** Create skeleton test files from plan hypothesis to begin Phase 2 validation.

**Assumption:** Error banner selector is `[data-testid="error-banner"]` (per governance docs).

**Skeleton Structure:**
```typescript
// tests/checkout/login.spec.ts
const { test, expect } = require('@playwright/test');

test.describe('Checkout Login', () => {
  test('should show error on invalid credentials', async ({ page }) => {
    // TO BE IMPLEMENTED: step-by-step
    await page.goto('/login');
    await page.fill('[data-testid="username"]', 'invalid@test.com');
    await page.fill('[data-testid="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    
    // HYPOTHESIS #1: Missing wait before assertion
    // await page.locator('[data-testid="error-banner"]').waitFor(...) // ADD THIS
    
    await expect(page.locator('[data-testid="error-banner"]'))
      .toContainText('Invalid credentials');
  });
});
```

**Impact:** Allows Phase 2 validation (hypothesis testing); NOT production-ready.

---

### Option 3: Abort and Defer to Planning Review

**Action:** Return to Plan phase for clarification on test file status.

**Rationale:** Without clear source of login/checkout tests, implementation proceeds on assumptions only.

**Timeline:** 1 day for clarification; then restart implementation.

---

## RECOMMENDED PATH FORWARD

### Immediate (Next 30 min)

1. **Clarify Test Source:**
   - [ ] Are login/checkout tests supposed to exist already?
   - [ ] Should they be created from scratch (violates "implement only plan steps")?
   - [ ] Is there a shared test suite to migrate/integrate?

2. **Confirm File Locations:**
   - [ ] Should tests be TypeScript (`.ts`) or JavaScript (`.js`)?
   - [ ] Should page object be `pages/login.page.ts` or `tests/pages/LoginPage.js`?
   - [ ] Should checkout tests be in `tests/checkout/` or `tests/specs/checkout/`?

3. **Provide Test Code:**
   - [ ] Share existing login/checkout tests (if available elsewhere)
   - [ ] OR authorize creation of minimal test structure for Phase 2
   - [ ] OR defer to planning phase for clarification

### If Tests Provided (< 1 hour)

1. **Execute Phase 1 Discovery:**
   ```bash
   Step 1.1: ✅ FOUND test files
   Step 1.2: Extract error-banner assertion → [selector, assertion line]
   Step 1.3: Trace wait strategy → [wait gaps identified]
   Step 1.4: Measure baseline → [failure rate: X%]
   ```

2. **Execute Phase 2 Hypothesis Validation:**
   ```bash
   Step 2.1: Add explicit wait → [test pass rate improvement: Y%]
   Step 2.2: Analyze timing via trace → [confirmed/ruled out]
   Step 2.3: Compare browsers → [Chromium vs Firefox comparison]
   ```

3. **Proceed to Phase 3 Implementation:**
   - Apply confirmed hypothesis fix
   - Update playwright.config.js (if needed)
   - Create page objects (if missing)
   - Document changes

4. **Execute Phase 4 Validation:**
   - Post-fix measurement (target: ≤5% failure rate)
   - Regression testing (full suite)
   - Root-cause confirmation

---

## CONSTRAINTS REVIEW

**User Constraint:** "Allowed files only: tests/checkout/login.spec.ts, pages/login.page.ts"

**Interpretation:**
- ✅ These are the ONLY files that should be modified during implementation
- ✅ No other test files should be touched (e.g., sample.spec.js)
- ✅ No scope expansion to other components

**Status:**
- 🔴 Files don't exist; cannot modify non-existent files
- ⚠️ Cannot proceed without Step 1.1 locating these files

**Action Required:**
- [ ] Provide or create these test files
- [ ] Confirm file format (TypeScript or JavaScript)
- [ ] Confirm test content (what assertions are being made?)

---

## SUMMARY OF BLOCKERS

### Primary Blocker: Missing Test Files

**Status:** 🔴 CRITICAL  
**Severity:** Blocks all subsequent steps  
**Resolution:** Provide login/checkout test files or clarify creation approach

### Secondary Blockers (Dependent on Primary)

| Blocker | Blocks | Status |
|---------|--------|--------|
| No error-banner selector identified | Step 1.2 + Phase 2 | 🔴 Waiting |
| No baseline flakiness measured | Step 1.4 + Phase 2 | 🔴 Waiting |
| No hypothesis validation data | Phase 2 + Phase 3 | 🔴 Waiting |
| No root-cause confirmed | Phase 3 decision | 🔴 Waiting |

---

## RESIDUAL RISKS & FOLLOW-UPS

### If Implementation Resumes With Provided Tests

**Risk 1: Test Environment Mismatch**
- **Risk:** Provided tests designed for different app/URLs than CI environment
- **Mitigation:** Verify testTarget URL matches CI configuration
- **Check:** `grep -n "goto\|navigate" tests/checkout/login.spec.ts` must point to correct app

**Risk 2: Selector Drift**
- **Risk:** Error-banner selector changes between test/app versions
- **Mitigation:** Use data-testid selectors (stable); avoid CSS classes (fragile)
- **Check:** Selector must be in app source when tests run

**Risk 3: Timeout Configuration Conflict**
- **Risk:** Increased timeouts in playwright.config.js break other tests
- **Mitigation:** Scope timeout increase to Chromium browser only (not all)
- **Check:** Run full suite after config change

**Risk 4: Fixture Integration Failure**
- **Risk:** customTest fixture doesn't properly clean state between retries
- **Mitigation:** Verify Playwright handles cleanup automatically
- **Check:** Run same test 5 times; confirm retry success

---

## IMPLEMENTATION CHECKPOINT

**Current Phase:** Discovery (Phase 1)  
**Current Step:** 1.1 (Locate test files)  
**Completion:** 0% (blocked)

**Next Steps:**
1. [ ] Provide login/checkout test files
2. [ ] Execute Step 1.2 (extract selectors)
3. [ ] Execute Step 1.3 (trace waits)
4. [ ] Execute Step 1.4 (measure baseline)
5. → Proceed to Phase 2

---

## APPENDIX: Test File Template (For Reference)

If minimal test structure needs to be created for Phase 2 validation:

```typescript
// tests/checkout/login.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Checkout Login', () => {
  
  test('user should see error on invalid credentials', async ({ page }) => {
    // Setup
    await page.goto('/login');
    
    // Test: submit invalid credentials
    await page.fill('[data-testid="username"]', 'invalid@test.com');
    await page.fill('[data-testid="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    // PHASE 2 VALIDATION: Does explicit wait fix flakiness?
    // Hypothesis #1: Missing visibility wait before assertion
    await page.locator('[data-testid="error-banner"]')
      .waitFor({ state: 'visible', timeout: 5000 });
    
    // Assert: error banner visible
    await expect(page.locator('[data-testid="error-banner"]'))
      .toContainText('Invalid credentials');
  });

  test('user should login successfully with valid credentials', async ({ page }) => {
    // Setup: login with valid user
    await page.goto('/login');
    await page.fill('[data-testid="username"]', 'standard_user');
    await page.fill('[data-testid="password"]', 'secret_sauce');
    await page.click('button[type="submit"]');
    
    // Assert: redirect to checkout/products page
    await page.waitForURL(/\/inventory|\/checkout/);
    await expect(page).toHaveURL(/\/inventory|\/checkout/);
  });
});
```

```typescript
// pages/login.page.ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('[data-testid="username"]');
    this.passwordInput = page.locator('[data-testid="password"]');
    this.submitButton = page.locator('button[type="submit"]');
    this.errorBanner = page.locator('[data-testid="error-banner"]');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    // Hypothesis #1 fix: explicit wait for error or success
    await this.page.waitForLoadState('networkidle');
  }

  async getErrorMessage(): Promise<string | null> {
    if (await this.errorBanner.isVisible()) {
      return await this.errorBanner.textContent();
    }
    return null;
  }
}
```

---

**Implementation Status:** 🔴 BLOCKED - Awaiting Test Files  
**Recommendation:** Provide login/checkout test files to proceed to Phase 1.2

