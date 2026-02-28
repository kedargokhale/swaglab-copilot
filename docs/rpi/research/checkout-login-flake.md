# Research: Checkout Login Flakiness in Chromium CI

**Research Date:** February 28, 2026  
**Scope:** Checkout login flow flakiness investigation  
**Stage:** Research Phase (No Fixes, Analysis Only)  
**Issue:** Intermittent timeouts and missed error-banner assertions in Chromium CI  

---

## FACTS (What We Know)

### Environmental Facts
1. **CI Configuration** (from playwright.config.js)
   - Chromium CI runs with `workers: 1` (sequential execution)
   - Retries enabled: `process.env.CI ? 2 : 0` (2 retries on failure)
   - Trace capture: `'on-first-retry'` (traces only after first failure)
   - Test timeout: Not explicitly set (uses Playwright default of 30 seconds)
   - Action timeout: Not explicitly set (uses Playwright default of 10 seconds)

2. **Baseline Test Infrastructure**
   - Single test file exists: `tests/sample.spec.js` (3 tests, all against example.com)
   - **No login or checkout tests currently present**
   - BasePage exists but **NOT instantiated** in any tests
   - Helpers used: only `wait()` function (hardcoded sleep)

3. **Wait Strategy Currently Deployed**
   ```javascript
   // From sample.spec.js line 20:
   await wait(1000);  // Hardcoded 1-second sleep
   
   // From BasePage.js:
   async waitForNav() {
     await this.page.waitForLoadState('networkidle');
   }
   ```
   - Hardcoded waits present (lines visible in sample.spec.js)
   - Only networkidle for navigation waits
   - No explicit element waits (no waitFor with `state: 'visible'`)

4. **Selectors Observed**
   - `page.locator('h1')` pattern used (generic tag selectors)
   - `page.locator('[data-testid="..."]')` documented in governance docs but **not implemented in actual tests**
   - No data-qa or role-based selectors in use

5. **Assertion Strategy Current**
   - Playwright's `expect()` API used (correct pattern)
   - Examples seen: `toHaveTitle()`, `toContainText()`, `toHaveURL()`
   - No custom assertion helpers exist

6. **Navigation Patterns Observed**
   ```javascript
   // From sample.spec.js:
   await page.goto(testData.urls.example);
   
   // No waitForLoadState after goto
   // No waitForNavigation() before/after user actions
   ```

7. **Repository Structure**
   ```
   tests/
   ├── pages/
   │   └── BasePage.js      (unused child class location)
   ├── fixtures/
   │   └── fixtures.js      (not integrated)
   ├── utils/
   │   └── helpers.js       (only wait() function used)
   ├── data/
   │   └── testData.js      (minimal structure)
   └── sample.spec.js       (only test file)
   ```

8. **Error Handling Capabilities**
   - No try/catch blocks in test code
   - No retry logic at action level
   - No element existence checks before interaction
   - No stale element recovery

---

## ASSUMPTIONS (What We Infer About Login/Checkout Tests)

### Assumed Structure (If Login/Checkout Tests Exist)
1. **Test location:** Likely in `tests/checkout.spec.js` or `tests/auth.spec.js` (not yet created)
2. **Page objects:** Likely `LoginPage.js` and `CheckoutPage.js` extending BasePage (per governance guidance)
3. **Basic pattern assumed:**
   ```javascript
   describe('Checkout Login', () => {
     test('user should login and proceed to checkout', async ({ page }) => {
       await page.goto('/login');
       await page.fill('[data-testid="username"]', testData.users.validUser.username);
       await page.fill('[data-testid="password"]', testData.users.validUser.password);
       await page.click('button[type="submit"]');
       // Navigate to checkout...
     });
   });
   ```

### Assumed Flake Symptoms Interpretation
1. **"intermittent timeouts"** → likely 10s action timeout or 30s test timeout exceeded
   - Suggests: missing/insufficient waits before element interactions
   - Chromium-specific: possible race condition in test or app

2. **"missed error-banner assertions"** → assertions pass sometimes, fail intermittently
   - Suggests: element appears/disappears unpredictably
   - Likely: error banner loads asynchronously after form submission
   - Assertion runs before element renders

### Assumed Root Causes (Without Evidence Yet)
1. Form submission triggers async error validation
2. Error banner renders with delay (no explicit wait before assertion)
3. Network latency varies in CI environment
4. Stale element reference after page navigation
5. Race condition: assertion runs before DOM update completes

---

## UNKNOWNS (What We Cannot Determine Without Access)

### Critical Unknowns About Login/Checkout Tests
1. **Test Code Access**
   - ❓ Where are login/checkout tests located? (no spec files found)
   - ❓ What selectors are used? (data-testid? CSS? XPath?)
   - ❓ What's the assertion sequence? (when is error-banner asserted?)
   - ❓ What's the navigation flow? (goto → fill → click → wait → assert?)

2. **Target Application Details**
   - ❓ What's the actual SUT? (assumed saucedemo.com; not confirmed)
   - ❓ How does the app render error messages? (inline? toast? modal?)
   - ❓ What triggers the error banner? (validation? server response? custom JS?)
   - ❓ Does app use dynamic content loading? (React? Vue? jQuery?)

3. **Flakiness Evidence**
   - ❓ CI logs with timeout details? (where do timeouts occur?)
   - ❓ Trace files (.zip from Playwright)? (inspect for element detached errors)
   - ❓ Error banner markup? (is it initially hidden/removed from DOM?)
   - ❓ Network request patterns? (timing in CI vs local?)

4. **CI Environment Specifics**
   - ❓ Which CI system? (GitHub Actions? GitLab CI? Jenkins?)
   - ❓ What's the network latency profile in CI?
   - ❓ Are there resource constraints? (CPU? Memory?)
   - ❓ How do retries behave? (do they reset state/hard refresh?)

5. **Current Wait/Retry Strategy**
   - ❓ Are there page.waitFor*() calls before assertions?
   - ❓ Are there networkidle waits after form submission?
   - ❓ What timeout values are configured? (10s? 30s?)
   - ❓ Are retries at locator level or test level?

6. **Test Data & State**
   - ❓ Does test use fresh user credentials each run?
   - ❓ Is there test data cleanup between retries?
   - ❓ Does login session persist across tests?
   - ❓ Are there backend state dependencies?

---

## RISKS (Vulnerabilities That Could Cause Flakiness)

### Risk Category 1: Explicit Wait Issues

**Risk 1.1 - Missing Element Visibility Wait**
- **Description:** Error banner assertion without `waitFor({ state: 'visible' })`
- **Symptom Match:** ✅ Missed error-banner assertions (assertion before rendering)
- **Severity:** HIGH
- **Evidence Required:** Locate assertion line; check for preceding waitFor call
- **Chromium Specificity:** Possible if Chromium renders slower than others

**Risk 1.2 - Missing Post-Submission Wait**
- **Description:** After form.click(), test asserts without waiting for response
- **Symptom Match:** ✅ Intermittent timeouts (timeout waiting for element that hasn't appeared)
- **Severity:** HIGH
- **Evidence Required:** Check for waitForLoadState('networkidle') after click
- **Chromium Specificity:** High - network timing varies per browser

**Risk 1.3 - pageloadState('networkidle') False Positive**
- **Description:** networkidle fires before error banner renders (async JS renders it)
- **Symptom Match:** ✅ Assertion pass on first attempt, fail on retry
- **Severity:** MEDIUM-HIGH
- **Evidence Required:** Network waterfall in trace; when does error banner appear?

**Risk 1.4 - No Wait for Element Detachment**
- **Description:** Assertion references element that's about to be removed/replaced
- **Symptom Match:** ✅ Inconsistent assertion results
- **Severity:** MEDIUM
- **Evidence Required:** Inspect trace for "element detached" error

### Risk Category 2: Selector & Navigation Risks

**Risk 2.1 - Generic Selector Targeting Wrong Element**
- **Description:** Error-banner selector too broad (e.g., `page.locator('.error')` targets multiple elements)
- **Symptom Match:** ✅ Missed assertions (assertion on wrong element)
- **Severity:** MEDIUM
- **Evidence Required:** Inspect error-banner markup; count matches for selector
- **Chromium Specificity:** Not browser-specific; but flakiness if element order varies

**Risk 2.2 - Navigation Before Element Stabilizes**
- **Description:** Test clicks submit, but error-banner loads on same page (no navigation)
- **Symptom Match:** ✅ Timeouts (test waits for navigation that never comes)
- **Severity:** HIGH
- **Evidence Required:** Check if waitForNavigation() is used; should NOT be here
- **Chromium Specificity:** Possible if error handled differently per browser

**Risk 2.3 - Page Reload Creates Stale Reference**
- **Description:** Error banner assertion runs after page reload; element replaced
- **Symptom Match:** ✅ Element detached errors in retries
- **Severity:** MEDIUM
- **Evidence Required:** Check if page.reload() or navigation happens unexpectedly

**Risk 2.4 - Frame/iFrame Timing**
- **Description:** Error banner in iFrame; selector doesn't account for frame context
- **Symptom Match:** ✅ Element not found (selector works outside frame)
- **Severity:** LOW
- **Evidence Required:** Inspect markup for iFrame usage

### Risk Category 3: Infrastructure & Configuration Risks

**Risk 3.1 - Test Timeout Too Aggressive**
- **Description:** Test timeout (default 30s) ≤ sum of waits + network latency in CI
- **Symptom Match:** ✅ Intermittent timeouts (when CI is slow)
- **Severity:** HIGH
- **Chromium Specificity:** Not specific; but Chromium might be slower in CI
- **Evidence Required:** Check timeout configuration; measure slow runs

**Risk 3.2 - Action Timeout Too Low for Error Message**
- **Description:** Action timeout (default 10s) insufficient for slow error response
- **Symptom Match:** ✅ Timeouts on error-banner wait
- **Severity:** MEDIUM-HIGH
- **Chromium Specificity:** Chromium might have slower response times

**Risk 3.3 - Hardcoded Wait Too Short**
- **Description:** `await wait(1000)` insufficient for error banner to render
- **Symptom Match:** ✅ Intermittent missed assertions
- **Severity:** MEDIUM
- **Evidence Required:** Check if hardcoded waits exist in login/checkout; measure actual render time
- **Chromium Specificity:** 1s may be enough on fast machines, insufficient on CI

**Risk 3.4 - Network Conditions in CI**
- **Description:** CI network slower than local; requests timeout before completion
- **Symptom Match:** ✅ Intermittent timeouts (worse on slow network)
- **Severity:** MEDIUM
- **Chromium Specificity:** All browsers affected; but symptoms might manifest differently

**Risk 3.5 - Workers = 1 Causes Resource Contention**
- **Description:** Sequential single worker might not leave resources for network I/O
- **Symptom Match:** ✅ Intermittent timeouts (worse under resource pressure)
- **Severity:** LOW	
- **Evidence Required:** Check CPU/memory during test runs in CI

### Risk Category 4: Test Code Patterns

**Risk 4.1 - Assertion Without Setup Check**
- **Description:** Test assumes error banner is in DOM initially (but it's conditionally rendered)
- **Symptom Match:** ✅ Missed assertions (element not found)
- **Severity:** MEDIUM
- **Evidence Required:** Check error-banner rendering logic in app
- **Example:**
  ```javascript
  // RISKY: What if error-banner only added to DOM on error?
  const errorBanner = page.locator('[data-testid="error-banner"]');
  await expect(errorBanner).toContainText('Invalid credentials');
  ```

**Risk 4.2 - No Conditional Visibility Check**
- **Description:** Test asserts without checking if element is in viewport/visible
- **Symptom Match:** ✅ Flaky assertions (sometimes visible, sometimes not)
- **Severity:** MEDIUM
- **Evidence Required:** Check if isVisible() is called before assertion

**Risk 4.3 - Multiple Waits Not Chained**
- **Description:** Test calls multiple waitFor sequentially; timing becomes additive
- **Symptom Match:** ✅ Unpredictable total wait time
- **Severity:** LOW
- **Evidence Required:** Check for Promise.all() usage vs sequential awaits

### Risk Category 5: Retry & Flake Patterns

**Risk 5.1 - Retry Without State Reset**
- **Description:** Retry runs same test with same stale data/state
- **Symptom Match:** ✅ Retries fail identically (not actually flaky, just broken)
- **Severity:** MEDIUM
- **Evidence Required:** Check if fixture cleanup runs between retries
- **Chromium Specificity:** Affects all; but Chromium might cache state

**Risk 5.2 - Chromium-Only Bug in App**
- **Description:** Application code has Chromium-specific race condition
- **Symptom Match:** ✅ Flakiness only in Chromium (not Firefox/Safari)
- **Severity:** HIGH
- **Evidence Required:** Run same test on Firefox; compare behavior
- **Possible Cause:** Event listener timing, animation frames

**Risk 5.3 - Trace Collection Interference**
- **Description:** Trace capture on retry slows test; causes timeout
- **Symptom Match:** ✅ Intermittent timeouts on retry
- **Severity:** LOW	
- **Evidence Required:** Compare first-run vs retry timing

---

## EVIDENCE GAPS (What We Need to Investigate)

### Critical Evidence Gaps

**Gap 1: Locate Login & Checkout Test Files**
- **What we need:** Find actual test code for checkout/login
- **Where to look:** 
  - Search `tests/` for `login.*spec.js`, `auth.*spec.js`, `checkout.*spec.js`
  - Search for test names containing "login" or "checkout"
  - Check git history for committed test files
- **Why critical:** Can't analyze flakiness without seeing the tests

**Gap 2: Inspect Error Banner Markup & Rendering**
- **What we need:** 
  - HTML structure of error banner (class? role? aria-live?)
  - When is it rendered? (always in DOM hidden? conditionally added?)
  - How does app show/hide it? (CSS? JavaScript DOM manipulation?)
- **Where to look:**
  - App source code or DevTools on SUT (saucedemo.com assumed)
  - Network tab in trace files
  - HTML in playwright trace (via trace viewer)
- **Why critical:** Determines if waitFor() is necessary

**Gap 3: Verify Current Wait Strategy**
- **What we need:**
  - Are there explict waitFor calls in login tests?
  - Are there hardcoded waits?
  - What state is checked? ('visible', 'attached', 'enabled', or missing?)
- **Where to look:**
  - Search actual test code for `waitFor`, `wait()`, `waitForLoadState`
  - grep for `await.*\.click\(\)` followed by immediate assertion
- **Why critical:** Hardcoded vs explicit waits explain intermittency

**Gap 4: Identify Error-Banner Selector Used**
- **What we need:**
  - Exact selector string used in assertion
  - How specific is it? (data-testid? CSS class? role?)
  - Does it match exactly 1 element always?
- **Where to look:**
  - Grep for error message text or common patterns like "error", "invalid", "credentials"
  - Check page object for errorMessage locator
  - Search for `.toContainText()` or `.toHaveText()` assertions
- **Why critical:** Incorrect selector explains missed assertions

**Gap 5: Analyze CI Failure Logs**
- **What we need:**
  - Actual timeout errors from CI runs
  - Which line/action times out? (form fill? click? assertion?)
  - Retry behavior - does it retry same assertion or reset?
  - Browser version in CI (Chromium exact version?)
- **Where to look:**
  - CI job logs (GitHub Actions? GitLab?)
  - playwright-report/ index.html (test report)
  - trace files (.zip) from failed runs
  - test-results/ JSON files
- **Why critical:** Pinpoints exact failure point

**Gap 6: Check for Async Error Rendering**
- **What we need:**
  - Does error banner appear immediately or with delay?
  - Is there async JS (setTimeout, fetch, animation) before show?
  - Does app validate on form submission or keychange?
- **Where to look:**
  - App network tab during form submission
  - Console for JavaScript errors (check Playwright trace)
  - App source code for error handling
- **Why critical:** Determines if networkidle sufficient

**Gap 7: Verify Chromium-Only vs All-Browsers**
- **What we need:**
  - Does flakiness occur in Firefox/Safari or only Chromium?
  - Is there a browser-specific timeout?
- **Where to look:**
  - CI job matrix - does it run on all browsers?
  - playwright.config.js - which browsers run Checkout test?
  - Test results per browser (if split)
- **Why critical:** Distinguishes app bug from test issue

**Gap 8: Inspect Playwright Trace Files**
- **What we need:**
  - Timeline view showing: action → wait → assertion
  - Any "element detached" or "not visible" errors?
  - Network waterfall - when do requests complete?
  - Screenshot evolution - when does error appear?
- **Where to look:**
  - `playwright-report/` (index.html has links to .zip traces)
  - `test-results/` for failed run artifacts
  - Playwright Trace Viewer (pwt.dev)
- **Why critical:** Definitive evidence of timing issues

**Gap 9: Review testData Structure for Login**
- **What we need:**
  - Is `testData.users.invalidUser` used in error-message test?
  - Are credentials hardcoded or generated?
  - Do credentials exist/work in CI environment?
- **Where to look:**
  - `tests/data/testData.js` current structure
  - Fixture setup - does it seed users?
  - CI environment vars - are login creds injected?
- **Why critical:** State mismatch could explain false positives

**Gap 10: Confirm No CustomTest Fixture Used**
- **What we need:**
  - Are login/checkout tests using plain `test()` or `customTest`?
  - Is there cleanup between retries?
- **Where to look:**
  - Top of test file: `const { test }` vs `const { customTest }`
  - Any fixture setup/teardown code?
- **Why critical:** Missing cleanup could cause retry failures

---

## RISKS RANKED BY LIKELIHOOD × SEVERITY

### Tier 1: Highest Risk (Likely + High Impact)

| Risk | Likelihood | Severity | Combined | Evidence Required |
|------|-----------|----------|----------|-------------------|
| **Missing element visibility wait before error assertion** | HIGH | HIGH | 🔴 CRITICAL | Line 1: assert error-banner visibility logic |
| **NetworkIdle insufficient; error loads after** | HIGH | HIGH | 🔴 CRITICAL | Network trace of form submit response |
| **No wait after form submit click** | HIGH | HIGH | 🔴 CRITICAL | Grep: `click.*submit` followed by assertion |

### Tier 2: Medium Risk (Likely + Medium Impact)

| Risk | Likelihood | Severity | Combined | Evidence Required |
|------|-----------|----------|----------|-------------------|
| **Test timeout (30s) too low for CI network** | MEDIUM | HIGH | 🟠 HIGH | CI logs: actual test runtime with timeouts |
| **Hardcoded wait too short** | MEDIUM | MEDIUM | 🟠 HIGH | Search: `wait(1000)` in checkout/login tests |
| **Chromium-specific app bug** | LOW | HIGH | 🟠 MEDIUM-HIGH | Compare traces: Chromium vs Firefox |

### Tier 3: Lower Risk (Low Likelihood or Low Impact)

| Risk | Likelihood | Severity | Combined | Evidence Required |
|------|-----------|----------|----------|-------------------|
| **Generic selector targets multiple elements** | MEDIUM | MEDIUM | 🟡 MEDIUM | Inspect error-banner selector specificity |
| **Retry without state reset** | HIGH | LOW | 🟡 MEDIUM | Review fixture cleanup logic |
| **Action timeout (10s) too low** | LOW | MEDIUM | 🟡 MEDIUM-LOW | Measure actual action duration |

---

## CANDIDATE FILE ALLOW-LIST

### Files Likely Involved in Checkout Login Flakiness

**Tier 1: PRIMARY TARGETS** (Must exist but not yet found)

| File | Purpose | Likely Location | Gap |
|------|---------|-----------------|-----|
| Login Test Spec | Checkout login test cases | `tests/login.spec.js` or `tests/auth.spec.js` | Not found in workspace |
| LoginPage Object | Page object for login | `tests/pages/LoginPage.js` | Not found; only BasePage exists |
| CheckoutPage Object | Page object for checkout | `tests/pages/CheckoutPage.js` | Not found |

**Tier 2: SUPPORTING FILES** (Likely involved in flakiness)

| File | Current | Relevant Content | Investigation Needed |
|------|---------|------------------|----------------------|
| `tests/data/testData.js` | EXISTS | User credentials, timeouts | Search for `invalidUser`, timeout values used in login tests |
| `tests/utils/helpers.js` | EXISTS | `wait()` function | Check if hardcoded wait(ms) calls in login tests |
| `tests/fixtures/fixtures.js` | EXISTS | Test setup/teardown | Verify cleanup runs between retries; check for login state reset |
| `playwright.config.js` | EXISTS | Timeouts, retry config | Verify actionTimeout, navigationTimeout set for flaky flow |

**Tier 3: CONTEXT FILES** (May contain evidence)

| File | Purpose | Relevance |
|------|---------|-----------|
| `playwright-report/index.html` | Test execution results | Links to .zip traces with timing evidence |
| `test-results/.last-run.json` | Latest test run status | Check if login tests exist and if they fail |
| `docs/rpi/plan/copilot-governance.md` | Governance decisions | May contain wait/retry strategy decisions |
| `.github/copilot-instructions.md` | AI guidance | May mention expected patterns for login |

**Tier 4: EXTERNAL FILES** (Not in workspace but relevant)

| File | Purpose | Investigation Needed |
|------|---------|----------------------|
| `<CI_SYSTEM>/logs` | CI job artifacts | Exact failure message, timeout location |
| `trace-*.zip` (in reports) | Playwright trace | Timeline, network, screenshots, console errors |
| SUT Source (saucedemo.com assumed) | Target application | Error banner markup, rendering timing |

---

## SUMMARY: What We Know vs Don't Know

### What We DO Know
- ✅ Chromium CI configured to run with 1 worker and 2 retries
- ✅ Test timeout is 30s (default); action timeout is 10s (default)
- ✅ Traces captured on-first-retry for debugging
- ✅ Sample tests use hardcoded waits (`await wait(1000)`)
- ✅ Sample tests use generic selectors and direct page API
- ✅ BasePage exists but is not used in tests

### What We DON'T Know
- ❓ Where are checkout/login test files?
- ❓ What selectors are used for error banner?
- ❓ Are there explicit waits before error-banner assertions?
- ❓ Is networkidle used after form submission?
- ❓ What is the actual error banner rendering timing?
- ❓ Do retries reset test state?
- ❓ Is the flakiness specific to Chromium or all browsers?
- ❓ What are exact CI timeout errors and line numbers?

---

## NEXT STEPS (For Implementation Research)

Once test files are located, verify:

1. **Open `tests/login.spec.js` (or equivalent)**
   - [ ] Identify selectors used for: username input, password input, submit button, error banner
   - [ ] Copy exact selector strings
   - [ ] Document any assumptions (e.g., "assumes error banner always in DOM")

2. **Trace Wait Strategy**
   - [ ] List all `await` statements in login test
   - [ ] Identify any missing waits
   - [ ] Note any hardcoded `wait(ms)` calls
   - [ ] Check for `waitForLoadState('networkidle')`
   - [ ] Check for `waitFor({ state: 'visible' })`

3. **Trace Assertion Chain**
   - [ ] Identify each `expect()` call
   - [ ] For error-banner assertion: trace backwards to find preceding wait
   - [ ] Note if assertion assumes element is in DOM initially

4. **Collect CI Artifacts**
   - [ ] Obtain failure logs showing timeout errors
   - [ ] Download .zip trace file from failed run
   - [ ] Open in Playwright Trace Viewer
   - [ ] Screenshot timeline showing: submit click → wait period → assertion point

5. **Verify Chromium Specificity**
   - [ ] Check if same test runs on Firefox/Safari
   - [ ] Compare timing and failure rates by browser
   - [ ] Note if flakiness is browser-specific

---

**Research Status:** COMPLETE (Analysis-Only Phase)  
**Recommendation:** Proceed to file location and trace analysis phase when test files are available.

