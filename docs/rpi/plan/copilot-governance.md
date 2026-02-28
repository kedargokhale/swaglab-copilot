# RPI Phase: Implementation Plan for Copilot Governance
**Repository:** Swaglab Copilot (Playwright JavaScript Test Automation)  
**Planning Date:** February 28, 2026  
**Stage:** RPI Planning Phase (No Implementation Yet)  
**Based On:** docs/rpi/research/copilot-governance.md

---

## 1. CRITICAL DECISIONS REQUIRED (Blocking Criteria)

Before implementation can proceed, the following **unknowns must be resolved**:

### 1.1 Decision 1: Actual System Under Test (SUT)

**Question:** What application is being tested?

| Option | Evidence | Impact |
|--------|----------|--------|
| **saucedemo.com** (Sauce Labs) | Project name "Swaglab"; common demo app | Affects locators, auth flow, test data |
| **example.com** (current) | Baseline in testData.js | Simple but insufficient for real governance |
| **Other internal app** | Unknown | Must be documented |

**Decision Needed By:** Week 1 of planning  
**Impact Scope:** Locator strategy, environment configuration, test data, accessibility scope  
**Owner:** Product/QA Lead

---

### 1.2 Decision 2: Environment Topology

**Question:** How many environments and how are they accessed?

| Environment | Base URL | Credentials | Data State | Expected Status |
|-------------|----------|-------------|-----------|-----------------|
| Local | http://localhost:3000 | ? | ? | ? |
| Dev | ? | ? | ? | ? |
| Staging | ? | ? | ? | ? |
| Production | ? | ? | ? | ? |

**Decision Needed By:** Week 1 of planning  
**Impact Scope:** Configuration strategy, baseURL injection, CI matrix  
**Owner:** DevOps/Infrastructure Lead

---

### 1.3 Decision 3: CI/CD System & Configuration

**Question:** What CI system is in use and how are environment variables injected?

| Aspect | Current | Decision Needed |
|--------|---------|-----------------|
| CI System | Unknown (only process.env.CI checked) | GitHub Actions, GitLab CI, Jenkins, CircleCI, other? |
| Env Var Injection | Implicit (process.env.CI) | Pattern for baseURL, credentials, browser selection |
| Build Matrix | Unknown | OS, Node version, browser requirements |
| Artifact Storage | playwright-report/ (local) | How/where to store CI artifacts |
| Secret Management | Unknown | How to handle credentials securely |

**Decision Needed By:** Week 1 of planning  
**Impact Scope:** Configuration patterns, prompt file content, automation scripts  
**Owner:** CI/Infrastructure Lead

---

### 1.4 Decision 4: Test Data Lifecycle

**Question:** Should tests use only static data or create/destroy data dynamically?

| Approach | Scope | Pros | Cons |
|----------|-------|------|------|
| **Static only** (current) | testData.js hardcoded values | No setup/teardown complexity | Tests interfere if mutable data |
| **Dynamic via API** | API calls to create/destroy | Clean state per test | Requires API knowledge, slower |
| **Hybrid** | Static for reads, API for mutations | Balanced | More complex |

**Decision Needed By:** Week 1 of planning  
**Impact Scope:** Fixture patterns, test data utilities, test isolation rules  
**Owner:** QA Lead

---

### 1.5 Decision 5: Accessibility Requirements

**Question:** Is accessibility (a11y) testing mandatory?

| Requirement | Scope | Decision Needed |
|-------------|-------|-----------------|
| **WCAG Level** | A, AA, or AAA? | Which level is mandatory? |
| **Tools** | axe, lighthouse, pa11y? | What library/tool? |
| **Coverage** | All pages or selected? | Which pages in scope? |
| **Enforcement** | Required in all tests or separate suite? | Part of main tests or separate? |

**Decision Needed By:** Week 2 of planning (lower priority)  
**Impact Scope:** Test creation guidelines, utility functions, automated checks  
**Owner:** QA/Product Lead

---

### 1.6 Decision 6: Performance Testing Scope

**Question:** Should tests validate performance metrics?

| Metric | Current | Decision Needed |
|--------|---------|-----------------|
| Page Load Time | Not checked | Max acceptable load time? |
| Test Runtime | Not limited | Max per-test duration? |
| Network Throttling | Not applied | Should tests simulate slow networks? |

**Decision Needed By:** Week 2 of planning (lower priority)  
**Impact Scope:** Configuration, timeout values, test assertions  
**Owner:** QA/DevOps Lead

---

## 2. STRATEGIC DECISIONS FOR GOVERNANCE

### 2.1 Strategic Decision 1: Locator Selection Strategy

**Question:** What is the mandatory locator selection approach?

**Proposed Governance:**

```
Locator Hierarchy (in order of preference):
1. data-testid attribute (most stable)
2. data-qa attribute (if data-testid not available)
3. CSS selectors with stable class combinations
4. XPath (only if no other option)
❌ DO NOT use: text selectors, position-based selectors, fragile class names
```

**Implications:**
- Requires app developers to add test attributes OR tests must use CSS selectors
- Affects test code structure and brittleness
- Copilot must enforce during test generation

**Decision Needed:** Confirm if app has test attributes available  
**Owner:** QA Lead

---

### 2.2 Strategic Decision 2: Wait & Retry Philosophy

**Question:** What is the explicit wait and retry strategy?

**Proposed Governance:**

```
Wait Hierarchy:
1. Explicit element waits (locator.waitFor())     [highest priority]
2. Page load waits (page.waitForLoadState())      [medium priority]
3. Hardcoded timeouts (wait(), setTimeout)        [lowest priority - avoid]

Retry Strategy:
- Config-level: 2 retries on CI, 0 on local (already in place)
- Action-level: Click/fillInput should NOT retry; should fail fast
- Test-level: If action fails, entire test fails (no action recovery)
```

**Implications:**
- Tests must always wait for elements before interaction
- Eliminates flaky "wait and retry" patterns
- Makes failures deterministic
- Simplifies debugging

**Decision Needed:** Confirm acceptable for team  
**Owner:** QA Lead

---

### 2.3 Strategic Decision 3: Page Object Model Child Pattern

**Question:** When must tests create derived page objects?

**Proposed Governance:**

```
POM Pattern Rules:
- BasePage is abstract; never used directly in tests
- Every app page MUST have a derived class inheriting BasePage
- Naming: <PageName>Page (e.g., LoginPage, ProductPage, CheckoutPage)
- Location: tests/pages/<PageName>.js
- Constructor: super(page); + page-specific initialization

Example Structure:
class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput = page.locator('[data-testid="username"]');
    this.passwordInput = page.locator('[data-testid="password"]');
    this.loginButton = page.locator('button[type="submit"]');
  }
  
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
```

**Implications:**
- Requires page object for every distinct page/section
- Encapsulates page-specific locators and actions
- Copilot must generate/validate per-page classes

**Decision Needed:** Accept as mandatory?  
**Owner:** QA Lead

---

### 2.4 Strategic Decision 4: Fixture Extension Pattern

**Question:** How should tests extend custom fixtures?

**Proposed Governance:**

```
Fixture Extension Rules:
- All tests MUST extend customTest (not default test)
- customTest must provide: testInfo logger, browser context setup
- Custom fixtures should provide:
  * Authentication (if needed)
  * Database reset (if applicable)
  * API mock setup (if applicable)
  * Test artifact labeling

Example Test:
const { customTest } = require('./fixtures/fixtures');

customTest('user login flow', async ({ page, testInfo }) => {
  testInfo.logs.info('Starting login test');
  await loginPage.login(testData.users.valid.username, ...);
  // test body
});
```

**Implications:**
- Fixtures become integration point for setup/teardown
- Customizable per team needs (DB, API, auth)
- Copilot must import and use customTest

**Decision Needed:** What setup/teardown is needed?  
**Owner:** QA Lead

---

### 2.5 Strategic Decision 5: Environment Configuration Pattern

**Question:** How should environment-specific config be injected?

**Proposed Governance:**

```
Configuration Hierarchy (highest → lowest priority):
1. Command-line arguments (--baseURL=xxx)
2. Environment variables (PLAYWRIGHT_BASE_URL)
3. .env file loaded by dotenv
4. config file (e.g., config.json per environment)
5. Defaults in playwright.config.js

Implementation:
- Use dotenv library: require('dotenv').config();
- Create .env.example (template) and .env (gitignored)
- Support: BASE_URL, API_URL, CREDENTIALS, BROWSER_LIMIT
- playwright.config.js should read from process.env

Example .env:
BASE_URL=http://localhost:3000
API_URL=http://localhost:5000
CREDENTIALS_USER=testuser@example.com
CREDENTIALS_PASS=password123
```

**Implications:**
- dotenv dependency must be added to package.json
- Local developers create .env file
- CI passes env vars at runtime
- Tests can switch environments without code changes

**Decision Needed:** Accept dotenv approach?  
**Owner:** DevOps/QA Lead

---

### 2.6 Strategic Decision 6: Test Data Lifecycle

**Question:** How should test data be created and cleaned up?

**Proposed Governance:**

```
Test Data Patterns:

For Static Data (unchanging):
- Store in tests/data/testData.js
- Import in fixtures or tests
- Example: test user credentials, URLs

For Dynamic Data (created/destroyed per test):
- Use fixtures with before/after hooks
- Example: user account created via API for test, deleted after
- Pattern: beforeEach → create data, afterEach → cleanup

For Mutating Data (shared but modified):
- Create snapshots in fixtures
- Reset before each test
- Example: shopping cart that persists within a test but resets between tests
```

**Implications:**
- Determines test isolation and parallelism safety
- Affects fixture complexity
- Affects test runtime (setup/cleanup overhead)

**Decision Needed:** Which data should be static vs dynamic?  
**Owner:** QA Lead

---

### 2.7 Strategic Decision 7: Test Naming & Organization

**Question:** What naming convention and test organization is mandatory?

**Proposed Governance:**

```
Test Naming Pattern:
describe('<Page/Feature>', () => {
  test('<action> should <expected result> [when <condition>]', () => { ... });
});

Example:
describe('Login Page', () => {
  test('user should login with valid credentials', () => { ... });
  test('user should see error when password is invalid', () => { ... });
  test('user should logout and redirect to login when clicking logout', () => { ... });
});

Test Organization:
- One describe block per page/feature
- Group related tests together
- Use nested describes for complex pages
- Max 10 tests per describe block; split if larger

Test Types (optional tags):
- @smoke: Critical happy path tests
- @sanity: Basic functionality
- @regression: Full feature coverage
- @e2e: Cross-feature workflows
- @mobile: Mobile-specific tests
- @accessibility: a11y validation
```

**Implications:**
- Enables test filtering and selective execution
- Improves test clarity
- Supports CI filtering (e.g., run only @smoke in PR checks)

**Decision Needed:** Accept this naming/organization?  
**Owner:** QA Lead

---

## 3. FILES TO CREATE/UPDATE

### 3.1 Files by Priority & Phase

#### Phase 1: Foundation (Must Complete)

| File Path | Purpose | Current State | Action | Owner |
|-----------|---------|---------------|--------|-------|
| `.github/qa-governance.md` | Central governance rules | Not exist | Create | Planning |
| `.github/locator-strategy.md` | Locator selection guidance | Not exist | Create | Planning |
| `.github/wait-retry-policy.md` | Wait/retry philosophy | Not exist | Create | Planning |
| `.github/pom-pattern.md` | POM child class template | Not exist | Create | Planning |
| `.github/test-naming.md` | Test naming conventions | Not exist | Create | Planning |
| `.env.example` | Environment config template | Not exist | Create | Planning |
| `tests/CONVENTIONS.md` | Local reference (mirrors .github files) | Not exist | Create | Planning |

#### Phase 2: Enhanced Tooling (Should Complete)

| File Path | Purpose | Current State | Action | Owner |
|-----------|---------|---------------|--------|-------|
| `.github/fixture-patterns.md` | Fixture extension examples | Not exist | Create | Implementation |
| `.github/environment-config.md` | Env config setup guide | Not exist | Create | Implementation |
| `.github/accessibility-guidelines.md` | a11y testing requirements | Not exist | Create | Implementation |
| `tests/fixtures/fixtures.js` | Enhanced fixtures | Exists (minimal) | Update | Implementation |
| `tests/utils/helpers.js` | Add wait utilities | Exists (3 functions) | Update | Implementation |
| `.copilot-instructions` | AI guidance (separate from GitHub) | Not exist | Create | Implementation |
| `.github/COPILOT-CHECKLIST.md` | Copilot validation steps | Not exist | Create | Implementation |

#### Phase 3: Continuous Governance (Nice to Have)

| File Path | Purpose | Current State | Action | Owner |
|-----------|---------|---------------|--------|-------|
| `docs/rpi/implement/implementation-log.md` | Track progress | Not exist | Create | Implementation |
| `.github/test-review-checklist.md` | PR review criteria | Not exist | Create | Implementation |
| `tests/lint-rules.js` | Custom ESLint rules (optional) | Not exist | Skip for now | N/A |

---

### 3.2 File Purposes & Dependencies

#### Foundation Files (Phase 1)

**1. `.github/qa-governance.md`** (Master Governance Document)
- **Purpose:** Central source of truth for all QA automation rules
- **Contents:**
  - Executive summary of governance philosophy
  - Links to specific guidance documents
  - Do/Don't checklist
  - Common Q&A
- **Audience:** QA team, developers, Copilot
- **Dependencies:** Decisions 2.1-2.7 above

**2. `.github/locator-strategy.md`** (Locator Selection)
- **Purpose:** Define how to select elements in tests
- **Contents:**
  - Locator hierarchy (data-testid > data-qa > CSS > XPath)
  - Examples (good vs bad)
  - Browser DevTools tips
  - Fallback strategy if attributes missing
- **Audience:** Test authors, Copilot
- **Dependencies:** Decision 2.1

**3. `.github/wait-retry-policy.md`** (Wait & Retry)
- **Purpose:** Define when and how to wait for elements/pages
- **Contents:**
  - Wait hierarchy (explicit > page > hardcoded)
  - Code examples
  - Timeout values per test category
  - When to use waitForLoadState vs waitForSelector
  - Retry strategy (config-level only)
- **Audience:** Test authors, Copilot
- **Dependencies:** Decision 2.2

**4. `.github/pom-pattern.md`** (Page Object Model)
- **Purpose:** Template and rules for creating derived page objects
- **Contents:**
  - Inheritance requirement (extend BasePage)
  - Naming convention (<Page>Page.js)
  - Constructor pattern (locator initialization)
  - Method encapsulation (actions only, no assertions)
  - Example: LoginPage, ProductPage, CheckoutPage
- **Audience:** Test authors, Copilot
- **Dependencies:** Decision 2.3

**5. `.github/test-naming.md`** (Test Organization & Naming)
- **Purpose:** Define test structure, naming, and organization
- **Contents:**
  - Naming pattern: describe/test structure
  - BDD format ("should" statements)
  - Test type tags (@smoke, @sanity, etc.)
  - Organization rules (one describe per page, max 10 tests)
  - Examples
- **Audience:** Test authors, Copilot
- **Dependencies:** Decision 2.7

**6. `.env.example`** (Environment Template)
- **Purpose:** Template for .env file with all required variables
- **Contents:**
  - BASE_URL (for each environment)
  - API_URL (if applicable)
  - CREDENTIALS_USER / CREDENTIALS_PASS
  - BROWSER_LIMIT (concurrency)
  - DEBUG (verbose logging)
- **Audience:** Local developers, CI/CD
- **Dependencies:** Decisions 1.2, 2.5

**7. `tests/CONVENTIONS.md`** (Local Quick Reference)
- **Purpose:** Local mirror of .github governance docs
- **Contents:**
  - Summarize all governance rules
  - Links to detailed .github docs
  - Copy of checklists for easy reference
- **Audience:** Test authors (primarily local)
- **Dependencies:** All Phase 1 files above

---

## 4. ORDERED IMPLEMENTATION STEPS

### 4.1 Decision Phase (Week 1: Before Implementation)

**BLOCKING: Must complete before proceeding to Step 2**

```
Step 1.1: Confirm SUT
  - [ ] Decision 1: What is actual SUT?
  - [ ] Outcome: saucedemo.com / other
  - [ ] Owner: Product Lead
  - [ ] Impact: Locator strategy, environment setup

Step 1.2: Map Environments
  - [ ] Decision 2: List all environments
  - [ ] Outcome: dev/staging/prod with URLs
  - [ ] Owner: DevOps Lead
  - [ ] Impact: Configuration strategy

Step 1.3: Verify CI/CD System
  - [ ] Decision 3: Confirm CI system and env var injection
  - [ ] Outcome: CI system identified, env var pattern defined
  - [ ] Owner: DevOps Lead
  - [ ] Impact: Configuration implementation

Step 1.4: Define Data Strategy
  - [ ] Decision 4: Static vs dynamic test data
  - [ ] Outcome: Data lifecycle defined
  - [ ] Owner: QA Lead
  - [ ] Impact: Fixture patterns

Step 1.5: Confirm Optional Decisions
  - [ ] Decision 5: a11y requirements (optional)
  - [ ] Decision 6: Performance scope (optional)
  - [ ] Owner: QA Lead
  - Duration: Parallel with 1.1-1.4
```

**Acceptance Criteria for Step 1:**
- ✅ All 6 unknowns resolved and documented
- ✅ All 7 strategic decisions made (sections 2.1-2.7)
- ✅ Decision document shared with all stakeholders
- ✅ Sign-off from QA Lead and DevOps Lead

---

### 4.2 Governance Documentation Phase (Week 2: Create Files)

**DEPENDS ON:** Step 1 decisions completed

```
Step 2.1: Create Locator Strategy Document
  - Create: .github/locator-strategy.md
  - Contents: Locator hierarchy, examples, fallback patterns
  - Owner: QA Lead
  - Duration: 2 hours
  - Review: Developer, QA

Step 2.2: Create Wait/Retry Policy Document
  - Create: .github/wait-retry-policy.md
  - Contents: Wait hierarchy, timeout values, retry rules
  - Owner: QA Lead
  - Duration: 2 hours
  - Review: QA Lead, Senior Test Engineer

Step 2.3: Create POM Pattern Document
  - Create: .github/pom-pattern.md
  - Contents: Inheritance rules, naming, template examples
  - Owner: QA Lead
  - Duration: 1.5 hours
  - Review: Test Engineering Lead

Step 2.4: Create Test Naming Conventions Document
  - Create: .github/test-naming.md
  - Contents: Naming pattern, test types, organization rules
  - Owner: QA Lead
  - Duration: 1 hour
  - Review: QA Lead

Step 2.5: Create Master Governance Document
  - Create: .github/qa-governance.md
  - Contents: Links to all documents, executive summary, Q&A
  - Owner: QA Lead
  - Duration: 1 hour
  - Review: QA Lead, DevOps Lead

Step 2.6: Create Environment Config Template
  - Create: .env.example
  - Contents: All env vars needed for multi-environment support
  - Owner: DevOps/QA Lead
  - Duration: 30 minutes
  - Review: DevOps Lead, local developers

Step 2.7: Create Local Reference
  - Create: tests/CONVENTIONS.md
  - Contents: Summary of all .github docs for local reference
  - Owner: QA Lead
  - Duration: 1 hour
  - Review: QA Lead

Subtotal Phase 2: ~9 hours
```

**Acceptance Criteria for Step 2:**
- ✅ All 7 documents created and reviewed
- ✅ Documents contain concrete examples and code
- ✅ Checklists and decision tables included
- ✅ No contradictions between documents
- ✅ Approved by QA Lead and key stakeholders

---

### 4.3 Copilot Integration Phase (Week 3: Setup Prompts)

**DEPENDS ON:** Steps 1 & 2 completed

```
Step 3.1: Create Copilot Checklist
  - Create: .github/COPILOT-CHECKLIST.md
  - Contents: What Copilot must verify in test generation
  - Owner: QA Lead
  - Duration: 1 hour
  - Checklist items:
    * POM instantiation required
    * Locator strategy compliance
    * Wait rules enforced
    * Test naming correct
    * Fixture extension present
    * Environment config used

Step 3.2: Create Copilot Instructions File
  - Create: .copilot-instructions (VS Code workspace file)
  - Contents: Copilot guidance for this workspace
  - Owner: QA Lead
  - Duration: 1 hour
  - Scope: Pointer to governance docs + key rules

Step 3.3: Update .github/copilot-instructions.md
  - Update: Expand from 18 lines to comprehensive guidance
  - Contents: Full governance rules extracted for Copilot
  - Owner: QA Lead
  - Duration: 1.5 hours

Step 3.4: Create Fixture Patterns Document
  - Create: .github/fixture-patterns.md
  - Contents: How to extend customTest, setup/teardown examples
  - Owner: Implementation Lead
  - Duration: 1.5 hours
  - Review: QA Lead

Subtotal Phase 3: ~5 hours
```

**Acceptance Criteria for Step 3:**
- ✅ Copilot checklist covers all governance rules
- ✅ Instructions file linked in VS Code settings (if applicable)
- ✅ All governance docs referenced in copilot-instructions.md
- ✅ Team confirmed they understand prompts for Copilot

---

### 4.4 Tool Setup Phase (Week 3-4: Code Changes BEGIN)

**DEPENDS ON:** Steps 1-3 completed

```
Step 4.1: Install dotenv Dependency
  - Update: package.json
  - Add: dotenv package
  - Run: npm install
  - Duration: 30 minutes

Step 4.2: Enable dotenv in Config
  - Update: playwright.config.js
  - Add: require('dotenv').config() at top
  - Use: process.env.BASE_URL, etc.
  - Duration: 30 minutes
  - Review: DevOps Lead

Step 4.3: Update Fixture Framework
  - Update: tests/fixtures/fixtures.js
  - Enhance: Add logging, authentication setup, data reset hooks
  - Duration: 2 hours
  - Review: QA Lead

Step 4.4: Add Wait Utilities to Helpers
  - Update: tests/utils/helpers.js
  - Add: waitForElementVisible, waitForElementClickable, etc.
  - Duration: 1 hour
  - Review: QA Lead

Step 4.5: Create Example Page Object
  - Create: tests/pages/LoginPage.js (example)
  - Purpose: Show pattern to Copilot
  - Duration: 45 minutes
  - Review: QA Lead

Subtotal Phase 4: ~5 hours
NOTE: This phase is IMPLEMENTATION, not planning.
```

---

## 5. OUTPUT SCHEMAS FOR GOVERNANCE DOCUMENTS

### 5.1 Schema: qa-governance.md (Master Document)

```markdown
# QA Automation Governance Rules

## 1. Executive Summary
- Philosophy statement (1-2 sentences)
- Key principles (3-5 bullet points)

## 2. Governance Documents (Table of Contents)
- Link to each governing document
- Brief description (1 line)

## 3. Do's & Don'ts Checklist
### Do's:
- [ ] Use POM pattern with derived page classes
- [ ] Wait for elements explicitly before interaction
- [ ] [... more checkpoints]

### Don'ts:
- [ ] Don't hardcode waits (wait(1000))
- [ ] Don't use page.fill() directly; use page object methods
- [ ] [... more prohibitions]

## 4. Quick Reference Table
| Rule | Where Defined | Impact |
|------|---------------|--------|
| Locator Strategy | locator-strategy.md | Test brittleness |
| [... more rows] |

## 5. Common Questions
Q: When should I wait?
A: Always before interaction. See wait-retry-policy.md.

[... more Q&A]

## 6. Governance Enforcement
- How: Copilot guidance + code review checklist
- When: Every PR + test generation
- Review: .github/COPILOT-CHECKLIST.md
```

---

### 5.2 Schema: locator-strategy.md

```markdown
# Locator Selection Strategy

## Locator Hierarchy
1. **data-testid** (most stable)
   - Pros: Explicit intent, independent of UI changes
   - Use: All new tests; preferred in production apps
   - Example: page.locator('[data-testid="login-button"]')

2. **data-qa** (stable alternative)
   - Pros: QA-specific; clear intent
   - Use: When data-testid unavailable
   - Example: page.locator('[data-qa="user-menu"]')

3. **CSS Selectors** (moderate stability)
   - Pros: Works with existing HTML
   - Use: When no test attributes available
   - Pattern: Avoid fragile class names; use role or type when possible
   - Example: ✅ button.btn-primary (bad) ❌ page.click('button:nth-child(3)')

4. **XPath** (least preferred)
   - Use: Only as last resort
   - Anti-pattern: Position-based ❌ //button[3]

## Anti-Patterns
❌ Text selectors (breaks on copy changes)
❌ nth-child, nth-of-type (fragile to insertion)
❌ Dynamic classes (changes with state)
❌ Large compound selectors (too specific)

## Testing Selectors
- Use: Playwright Inspector with F12
- Verify: Selector returns exactly 1 element (unless intentional)
- Command: npx playwright test --debug

## Examples
### Good ✅
```javascript
const loginButton = page.locator('[data-testid="login-button"]');
const usernameInput = page.locator('[data-qa="username-input"]');
const submitBtn = page.locator('button[type="submit"][aria-label="Login"]');
```

### Bad ❌
```javascript
const button = page.locator('button'); // Too generic
const btn = page.locator('xpath=//button[contains(@class, "btn")][3]'); // Position-based
const field = page.locator('.input.form-field'); // Dynamic classes
```
```

---

### 5.3 Schema: wait-retry-policy.md

```markdown
# Wait & Retry Philosophy

## Wait Hierarchy

### Level 1: Explicit Element Waits (Recommended)
**When:** Before every interaction with DOM
**Pattern:** locator.waitFor() or locator.isVisible()
```javascript
await page.locator('[data-testid="submit"]').waitFor({ state: 'visible' });
await page.locator('[data-testid="submit"]').click();
```
**Timeout:** 10 seconds (default)

### Level 2: Page Load Waits (For Navigation)
**When:** After page.goto() or navigation
**Pattern:** page.waitForLoadState('networkidle')
```javascript
await page.goto('/login');
await page.waitForLoadState('networkidle');
```
**Timeout:** 30 seconds (default)

### Level 3: Hardcoded Waits (Avoid)
**When:** Only if levels 1-2 fail (rare)
**Pattern:** await wait(ms);
**Duration:** Keep to minimum; prefer explicit waits
❌ ANTI-PATTERN: Hardcoding 3-second waits between every action

## Retry Strategy
- **Config-level:** 2 retries on CI, 0 on local (already configured)
- **Action-level:** Do NOT retry; fail fast instead
- **Test-level:** If action fails, test fails (no recovery)
- **Rationale:** Masks real issues; makes failures non-deterministic

## Timeout Values
| Scenario | Timeout | Usage |
|----------|---------|-------|
| Element visibility | 10s | waitForSelector, waitForVisible |
| Page load | 30s | waitForLoadState |
| Network response | 30s | waitForResponse |
| Modal/dialog | 5s | waitForCondition |
| Navigation | 30s | goto() implicit |

## Common Patterns

### Pattern: Wait + Interact + Assert
```javascript
// GOOD
const submit = page.locator('[data-testid="submit"]');
await submit.waitFor({ state: 'visible', timeout: 10000 });
await submit.click();

// BAD
await page.click('[data-testid="submit"]'); // No explicit wait
await wait(1000); // Hardcoded wait
```

### Pattern: Wait for Navigation
```javascript
// GOOD
const [response] = await Promise.all([
  page.waitForNavigation(),
  page.click('[data-testid="submit"]')
]);

// Or simpler:
await page.goto(url);
await page.waitForLoadState('networkidle');
```

### Pattern: Conditional Visibility
```javascript
const element = page.locator('[data-testid="optional"]');
if (await element.isVisible()) {
  // do something
}
```

## Debugging Flaky Tests
1. Check if explicit wait is missing (add waitFor)
2. Verify correct state: visible, attached, enabled
3. Check timeout values (10s default often insufficient)
4. Use trace: `playwright test --trace=on`
5. Use inspector: `playwright test --debug`
```

---

### 5.4 Schema: pom-pattern.md

```markdown
# Page Object Model Pattern

## Rule: Inheritance is Mandatory
- ✅ All page objects MUST extend BasePage
- ✅ Constructor MUST call super(page)
- ✅ All locators initialized in constructor
- ✅ All actions as public methods
- ❌ Never instantiate page directly in tests; use page object

## Naming Convention
**File:** `tests/pages/<PageName>Page.js`
**Class:** `class <PageName>Page extends BasePage`

Examples:
- tests/pages/LoginPage.js → class LoginPage
- tests/pages/ProductPage.js → class ProductPage
- tests/pages/CheckoutPage.js → class CheckoutPage

## Structure Template

```javascript
// tests/pages/LoginPage.js
const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    // Initialize all locators in constructor
    this.usernameInput = page.locator('[data-testid="username"]');
    this.passwordInput = page.locator('[data-testid="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    this.errorMsg = page.locator('[data-testid="error-message"]');
  }

  // Public action methods
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async getErrorMessage() {
    return await this.errorMsg.textContent();
  }

  async isErrorVisible() {
    return await this.errorMsg.isVisible();
  }
}

module.exports = LoginPage;
```

## Rules for Page Object Methods

### Action Methods
- ✅ Encapsulate multi-step interactions
- ✅ Include all necessary waits
- ✅ Return page state for chaining or assertions
- ✅ Async/await pattern
- ❌ Never make assertions inside page methods

### Locator Initialization
- ✅ Always in constructor
- ✅ Use specific data-testid or CSS selectors
- ✅ Private (this.locator) or exposed as needed
- ❌ Don't dynamically create locators in methods

## Usage in Tests

```javascript
// ✅ CORRECT
const LoginPage = require('../pages/LoginPage');

test('user should login successfully', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.login('user@test.com', 'password');
  await expect(page).toHaveURL('/dashboard');
});

// ❌ INCORRECT
test('user should login', async ({ page }) => {
  await page.fill('[data-testid="username"]', 'user@test.com');
  await page.click('button[type="submit"]');
  // (direct page API usage; no page object)
});
```

## When to Create a New Page Object
- ✅ New distinct URL or feature section
- ✅ New set of interactive elements
- ✅ New business workflow (e.g., Product Search, Checkout)
- ❌ Not for simple one-off pages
- ❌ Don't create page objects for modals; add to parent page

## Inheritance Benefits
- Access to base methods: goto(), click(), waitForNav(), screenshot()
- Consistent structure across all pages
- Centralized error handling (if added to BasePage)
- Easy refactoring of common patterns
```

---

### 5.5 Schema: test-naming.md

```markdown
# Test Naming & Organization Conventions

## Test Naming Pattern

### Describe Block (Feature/Page Level)
```markdown
describe('<Feature/Page Name>', () => {
  // tests
});
```

### Test Case (Action Level)
```markdown
test('<action> should <expected result> [when <condition>]', () => {
  // test body
});
```

### Full Example

```javascript
describe('Login Page', () => {
  test('user should login successfully with valid credentials', () => {
    // arrange: valid user data
    // act: login
    // assert: redirect to dashboard
  });

  test('user should see error message when password is invalid', () => {
    // arrange: invalid password
    // act: attempt login
    // assert: error visible
  });

  test('user should logout and be redirected to login page', () => {
    // arrange: already logged in
    // act: click logout
    // assert: redirected to login
  });
});
```

## Naming Principles
- ✅ **Declarative:** Use "should" + expected outcome
- ✅ **Specific:** Include condition if needed
- ✅ **Concise:** 1 line; < 80 characters
- ✅ **Business Language:** Not implementation details
- ❌ **Avoid Vague:** "test login", "verify page"
- ❌ **Avoid Technical:** Method names, variable names

## Examples: Good vs Bad

### Good ✅
- "user should login with valid credentials"
- "error message should display when email is invalid"
- "cart should persist when navigating away and returning"
- "product should not appear in search results when out of stock"

### Bad ❌
- "login test"
- "verify auth flow"
- "test form validation"
- "check if user exists"

## Test Types (Optional Tags)

Add tags to describe test scope:

```javascript
test('user should login successfully @smoke', () => {
  // Critical happy path; runs in all PR checks
});

test('form should validate empty email @sanity', () => {
  // Basic functionality; runs in sanity passes
});

test('admin should manage all users @regression', () => {
  // Full coverage; runs nightly
});

test('mobile user should checkout @mobile', () => {
  // Mobile-specific; runs on mobile devices
});

test('page should pass accessibility audit @a11y', () => {
  // Accessibility; runs in a11y suite
});
```

## Describe Block Organization

### Rule: One Feature Per Describe
```javascript
describe('Shopping Cart', () => {
  test('user should add product to cart', () => { ... });
  test('user should remove product from cart', () => { ... });
  test('user should update product quantity', () => { ... });
  // (max 10 tests per block)
});

// Separate block for checkout flow
describe('Checkout', () => {
  test('user should enter shipping address', () => { ... });
  test('user should select shipping method', () => { ... });
  // ...
});
```

### Rule: Don't Exceed 10 Tests Per Block
If describe has > 10 tests, split into multiple blocks:

```javascript
// ❌ TOO MANY
describe('Admin Dashboard', () => {
  test('... 1', () => { ... });
  test('... 2', () => { ... });
  // ... 15 tests total
});

// ✅ SPLIT IT UP
describe('Admin Dashboard - Users', () => {
  test('... 1', () => { ... });
  test('... 5', () => { ... });
});

describe('Admin Dashboard - Settings', () => {
  test('... 6', () => { ... });
  test('... 10', () => { ... });
});
```

## File Organization

### Single-File Tests (< 50 tests)
```
tests/
├── login.spec.js          (login, logout, forgot password)
├── shopping.spec.js       (add, remove, update cart)
└── checkout.spec.js       (shipping, payment, confirmation)
```

### Multi-File Tests (> 50 tests)
```
tests/
├── auth/
│   ├── login.spec.js
│   ├── signup.spec.js
│   └── password-reset.spec.js
├── shopping/
│   ├── search.spec.js
│   ├── product-details.spec.js
│   └── cart.spec.js
└── checkout/
    ├── shipping.spec.js
    ├── payment.spec.js
    └── confirmation.spec.js
```

## Execution Patterns

### Run All Tests
```bash
npm test
```

### Run by Tag
```bash
npm test -- --grep '@smoke'
npm test -- --grep '@mobile'
npm test -- --grep '@regression'
```

### Run by File
```bash
npm test tests/login.spec.js
npm test tests/auth/
```
```

---

### 5.6 Schema: .env.example

```bash
# Environment Configuration Template
# Copy to .env and fill in for your environment
# Note: .env is gitignored; do not commit

# ============================================
# Application URLs
# ============================================
BASE_URL=http://localhost:3000
API_URL=http://localhost:5000

# ============================================
# Authentication Credentials
# Note: Use secrets in CI; never commit
# ============================================
CREDENTIALS_USER=testuser@example.com
CREDENTIALS_PASS=password123
CREDENTIALS_ADMIN_USER=admin@example.com
CREDENTIALS_ADMIN_PASS=adminpassword

# ============================================
# Playwright Configuration
# ============================================
# Concurrency limit (number of parallel workers)
BROWSER_LIMIT=4

# Debug mode (verbose logging)
DEBUG=false

# ============================================
# CI-Only Settings (set by CI system)
# ============================================
CI=false
# (GitHub Actions, GitLab CI, etc. set CI=true automatically)

# ============================================
# Environment Selection
# ============================================
ENV=local
# Options: local, dev, staging, production, performance
```

---

## 6. ACCEPTANCE CRITERIA

### 6.1 Planning Phase Acceptance (Before Implementation)

#### Must-Have Criteria
- ✅ All 6 critical unknowns resolved (Section 1)
- ✅ All 7 strategic decisions documented (Section 2)
- ✅ File list with purposes defined (Section 3)
- ✅ Implementation roadmap with phases (Section 4)
- ✅ Output schemas with examples (Section 5)
- ✅ Approval from: QA Lead, DevOps Lead, Product Lead

#### Should-Have Criteria
- ✅ Team meeting held to review plan
- ✅ Risks identified and mitigation planned
- ✅ Stakeholder sign-off in writing
- ✅ Timeline agreed upon

#### Nice-to-Have Criteria
- ✅ Implementation budget approved
- ✅ Resource allocation confirmed
- ✅ Training plan for team (if needed)

---

### 6.2 Governance Documentation Acceptance (Phase 2)

#### All Documents Must Have:
- ✅ Title and purpose statement (1st paragraph)
- ✅ At least 3 code examples (good and bad)
- ✅ Decision table or comparison matrix
- ✅ Review comments from QA Lead and peer
- ✅ Version number (v1.0)
- ✅ Last updated date

#### Specific Document Criteria:

**qa-governance.md:**
- ✅ Links to all other governance docs
- ✅ Comprehensive do's/don'ts checklist
- ✅ Q&A section with ≥5 questions

**locator-strategy.md:**
- ✅ Hierarchy with 4 levels explained
- ✅ ≥5 good examples, ≥5 bad examples
- ✅ Fallback strategy documented

**wait-retry-policy.md:**
- ✅ 3-level hierarchy explained
- ✅ Specific timeout values defined per scenario
- ✅ Debugging section for flaky tests
- ✅ Retry strategy clearly marked as config-only

**pom-pattern.md:**
- ✅ Template with constructor + methods
- ✅ Real example (LoginPage or similar)
- ✅ Usage example in test file

**test-naming.md:**
- ✅ Pattern with describe/test structure
- ✅ ≥5 good examples, ≥5 bad examples
- ✅ Test type tags documented with examples

**.env.example:**
- ✅ All required env vars clearly labeled
- ✅ Comments for each section
- ✅ Example values provided

**tests/CONVENTIONS.md:**
- ✅ Summary of all governance rules
- ✅ Links to full documents
- ✅ Local developer quick-start (2-3 min read)

---

### 6.3 Copilot Integration Acceptance (Phase 3)

#### Copilot Files Must Have:
- ✅ Clear instructions for AI code generation
- ✅ Links back to governance documents
- ✅ Checklist format (easy to validate)
- ✅ Examples of what Copilot should generate

#### .github/COPILOT-CHECKLIST.md Must Include:
```
Validation Checklist (when code is generated):
- [ ] Page object extends BasePage
- [ ] Locators use data-testid or data-qa
- [ ] Explicit waits before interactions
- [ ] Test naming follows pattern
- [ ] describe/test structure correct
- [ ] No hardcoded waits (wait(ms))
- [ ] test extends customTest (if applicable)
- [ ] Environment config used (not hardcoded URLs)
```

#### Copilot Instructions Must:
- ✅ Be readable by GitHub Copilot
- ✅ Reference governance documents
- ✅ Provide concrete code templates
- ✅ Include anti-patterns to avoid

---

## 7. ROLLBACK CRITERIA

### 7.1 When to Stop Implementation & Rollback

#### Rollback Trigger 1: Decisions Conflict
**Symptom:** Discovered conflict between 2 governance decisions  
**Example:** Decided "all tests use data-testid" but app has no test attributes  
**Action:**
1. Stop current phase
2. Re-evaluate conflicting decisions
3. Update decision document
4. Resume from conflict point

**Rollback Steps:**
- [ ] Revert recent governance doc changes
- [ ] Hold decision review meeting
- [ ] Update Section 1-2 of plan
- [ ] Resume with updated decision

---

#### Rollback Trigger 2: Team Consensus Lost
**Symptom:** Team votes to reject governance approach  
**Example:** "Wait hierarchy too strict; breaking existing tests"  
**Action:**
1. Halt all implementation
2. Review feedback specifically
3. Adjust governance (not arbitrarily; explain rationale)
4. Re-vote with team

**Rollback Steps:**
- [ ] Pause all implementation
- [ ] Facilitate team discussion
- [ ] Document feedback
- [ ] Update plan with compromises
- [ ] Re-vote and proceed

---

#### Rollback Trigger 3: Technical Infeasibility
**Symptom:** Cannot implement decision due to technical constraint  
**Example:** "Can't use dotenv; CI system incompatible"  
**Action:**
1. Stop implementation
2. Identify alternative technical approach
3. Update decision and plan
4. Get approval from DevOps/QA leads
5. Resume

**Rollback Steps:**
- [ ] Document technical blocker
- [ ] Research alternatives
- [ ] Update Section 1 decision
- [ ] Re-plan affected Phase 4 steps
- [ ] Resume with new approach

---

#### Rollback Trigger 4: Phase 2 Documents Inadequate
**Symptom:** Teams can't follow governance docs (too vague or conflicting)  
**Example:** "Locator strategy example doesn't work on actual app"  
**Action:**
1. Review documents against real app
2. Add missing examples or clarifications
3. Get peer review and approval
4. Re-release documents  
5. Resume Phase 3

**Rollback Steps:**
- [ ] Collect feedback from test authors
- [ ] Update governance docs (add examples, clarify ambiguities)
- [ ] Re-review with QA Lead
- [ ] Resume Phase 3 when clarity achieved

---

#### Rollback Trigger 5: Phase 3 Copilot Guidance Failure
**Symptom:** Copilot generates code that violates governance rules  
**Example:** "Copilot still generates hardcoded waits despite guidance"  
**Action:**
1. Test Copilot prompts in isolation
2. Refine prompt language
3. Add more explicit examples
4. Re-test with Copilot
5. Update guidance based on results

**Rollback Steps:**
- [ ] Document Copilot failure examples
- [ ] Iterate on prompt design
- [ ] Test each iteration
- [ ] Update COPILOT-CHECKLIST.md
- [ ] Resume Phase 3 with refined prompts

---

#### Rollback Trigger 6: Implementation Timeline Exceeded
**Symptom:** Phase 2 docs taking > 15 hours (planned: 9 hours)  
**Example:** "Each document requires 2+ hours of examples"  
**Action:**
1. Assess scope creep
2. Prioritize documents (governance > examples)
3. Reduce example count or defer to implementation phase
4. Resume with reduced scope

**Rollback Steps:**
- [ ] Review scope vs. planned hours
- [ ] Identify non-essential content
- [ ] Defer examples to impl phase if needed
- [ ] Release Phase 2 docs with minimal examples
- [ ] Resume Phase 3

---

### 7.2 Partial Rollback (Single File/Phase)

#### Rollback Individual Governance Document
**Scenario:** One document (e.g., accessibility-guidelines.md) is wrong  
**Action:**
1. Revert that file to previous version
2. Do NOT revert all documents
3. Fix and re-review the single document
4. Re-release
5. No impact on other phases

---

#### Rollback Phase 3 Only (Copilot Guidance)
**Scenario:** Copilot integration ineffective but governance docs are correct  
**Action:**
1. Keep all Phase 2 documents (governance)
2. Revert Phase 3 (copilot instructions)
3. Re-draft Copilot guidance with different approach
4. Resume Phase 3

**Why:** Governance is still valid; only prompt/guidance was wrong

---

### 7.3 Rollback Prevention Checklist

```
Before Starting Phase 2 (Documentation):
[ ] All decisions from Section 1 documented and approved
[ ] Team meeting held; no outstanding objections
[ ] QA Lead + DevOps Lead signed off

Before Starting Phase 3 (Copilot Guidance):
[ ] All governance documents reviewed and approved
[ ] Example code tested against real codebase
[ ] Team validates governance docs are followable

Before Starting Phase 4 (Implementation):
[ ] Copilot guidance validated with team
[ ] Tool requirements (dotenv, etc.) confirmed available
[ ] CI/CD system confirmed compatible with new config
```

---

## 8. RISK REGISTER

### High-Risk Scenarios

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| **Conflicting governance rules** | MEDIUM | HIGH | Decision review before Phase 2; peer review of docs |
| **Team rejects governance** | LOW | HIGH | Collaborative decision-making; explain rationale |
| **Locator strategy doesn't fit app** | MEDIUM | HIGH | Inspect actual app in Phase 1; document fallback |
| **CI/CD incompatible with config** | LOW | HIGH | Verify CI system in Phase 1; test in Phase 4 |
| **Copilot can't follow guidance** | MEDIUM | MEDIUM | Iterative prompt refinement; accept 80% compliance initially |
| **Phase 2 docs too complex** | MEDIUM | MEDIUM | Simplify language; move examples to Phase 4 |
| **Timeline slips** | HIGH | LOW | Prioritize; defer nice-to-haves; iterate inline |

---

## 9. SUCCESS METRICS

### Phase 1 (Decisions): Success Means
- ✅ All 6 unknowns resolved in writing
- ✅ 7 strategic decisions documented
- ✅ Team sign-off obtained
- **Timeline:** 1 week

### Phase 2 (Documentation): Success Means
- ✅ All 7 governance documents created
- ✅ Documents peer-reviewed and approved
- ✅ No contradictions between documents
- ✅ Examples tested or verified feasible
- **Timeline:** 2 weeks

### Phase 3 (Copilot Guidance): Success Means
- ✅ Copilot checklist created
- ✅ Instructions file comprehensive
- ✅ All governance rules addressable by Copilot
- ✅ Team confident in prompts
- **Timeline:** 1 week

### Phase 4 (Implementation): Success Means
- ✅ dotenv integrated
- ✅ Fixtures enhanced
- ✅ Helpers extended with wait utilities
- ✅ Example page object created
- ✅ All tests updated to follow governance
- **Timeline:** 2-3 weeks

**Overall Success:** Team creates new tests consistently following all governance rules with minimal Copilot guidance.

---

## 10. APPENDIX: Decision Template

### Copy this template for each decision in Section 1:

```markdown
## Decision: [Title]

### Question
[The core question to be answered]

### Options
| Option | Pros | Cons | Effort |
|--------|------|------|--------|
| Option A | ... | ... | |
| Option B | ... | ... | |

### Decision
**Selected:** Option X  
**Rationale:** [Why this option?]  
**Owner:** [Who decided?]  
**Date:** [When?]

### Implementation Implications
- [What must change if this decision is selected?]
- [What is blocked by this decision?]

### Sign-Off
- [ ] QA Lead approved
- [ ] DevOps Lead approved (if technical)
- [ ] Product Lead approved (if scope)
```

---

## 11. NEXT STEPS (After Planning Complete)

1. **Share Plan with Stakeholders** (Asynchronous review, 3 days)
2. **Hold Planning Review Meeting** (Team sync, 1 hour)
3. **Resolve Outstanding Questions** (Async discussion, 2-3 days)
4. **Approve Plan** (PM/QA lead sign-off, 1 day)
5. **Proceed to Phase 1: Decision Making** (Week 1)
6. **Then: Phase 2: Governance Documentation** (Week 2)
7. **Then: Phase 3: Copilot Integration** (Week 3)
8. **Then: Phase 4: Implementation & Tooling** (Weeks 4-5)

---

**Plan Document Status:** ✍️ **READY FOR REVIEW**

**Last Updated:** February 28, 2026

