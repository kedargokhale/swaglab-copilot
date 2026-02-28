# Checkout Flow Test - Stabilization Plan

**Phase**: RPI Plan (Root Cause Prevention & Investigation)  
**Status**: Planning - No Implementation  
**Date**: February 28, 2026  
**Based On**: [Research: Checkout Flow Flake](../research/checkout-flow-flake.md)

---

## 1. Scope Statement

### In Scope
- **Test File**: `tests/complete-checkout.spec.js` - Full checkout flow test
- **Page Objects**: 
  - `tests/pages/OrderConfirmationPage.js` - Confirmation verification
  - `tests/pages/CheckoutPage.js` - Form and navigation
  - `tests/pages/CartPage.js` - Cart quantity verification
- **Affected Browsers**: All 5 configurations (chromium, firefox, webkit, mobile-chrome, mobile-safari)
- **Failure Point**: Steps 12-15 (order confirmation verification)
- **Root Cause Investigation**: Selector validation and text extraction logic

### Out of Scope
- LoginPage or inventory flow (working correctly)
- Checkout form validation logic (test data appropriateness)
- Application-level checkout API or backend bugs
- Network infrastructure or flakiness beyond timing
- Other test suites (login.spec.js, checkout.spec.js)
- UI/UX improvements to confirmation page
- Performance optimization beyond stability
- Cross-browser compatibility improvements beyond current config

---

## 2. Root-Cause Hypotheses (Ranked by Evidence)

### Hypothesis 1: CSS Class Selectors Not Found (HIGHEST PRIORITY)
**Probability**: 95%  
**Evidence**:
- OrderConfirmationPage selectors `.complete-header` and `.complete-text` are unvalidated assumptions
- No DOM inspection evidence confirming these classes exist
- All 5 browsers fail identically, suggesting systematic selector mismatch
- Test reaches checkout form (error-context.md snapshot), then fails on confirmation queries
- `getText()` returns `null` when selector doesn't match

**Impact**: HIGH - Directly causes test failure  
**Related Vulnerabilities**:
- Vulnerability 1: OrderConfirmationPage Selectors Not Validated

---

### Hypothesis 2: Data-Test Attributes Mismatch (HIGH PRIORITY)
**Probability**: 85%  
**Evidence**:
- `[data-test="confirmation-message"]` and `[data-test="back-to-products"]` are untested
- Different from actual attribute values used in saucedemo.com application
- Affects both message verification and button interaction
- Related to Hypothesis 1 but targets different selector types

**Impact**: HIGH - Blocks confirmation message retrieval  
**Related Vulnerabilities**:
- Vulnerability 2: getText() Returns Null Not Handled

---

### Hypothesis 3: Text Content Formatting/Whitespace Issues (MEDIUM PRIORITY)
**Probability**: 65%  
**Evidence**:
- `getFullConfirmationText()` concatenates two `getText()` calls without null validation
- String matching with `toContain()` fails on whitespace/formatting differences
- "Thank you for your order!" might have line breaks, extra spaces, or be in different element
- Multi-part message might not be in sequential elements

**Impact**: MEDIUM - Causes soft assertion failures if selectors are found  
**Related Vulnerabilities**:
- Vulnerability 3: Confirmation Message Assertion Logic

---

### Hypothesis 4: Navigation Timing After Finish Button (MEDIUM PRIORITY)
**Probability**: 55%  
**Evidence**:
- `waitForNav('networkidle')` may return before confirmation page renders
- No URL verification after `clickFinish()` to confirm page transition
- Dynamic content loading after networkidle could cause element queries to fail
- Timing-dependent race condition

**Impact**: MEDIUM - Intermittent failures possible  
**Related Vulnerabilities**:
- Vulnerability 4: Navigation Timing After Finish Button

---

### Hypothesis 5: CartPage Quantity String Format Mismatch (LOW-MEDIUM PRIORITY)
**Probability**: 40%  
**Evidence**:
- `getItemQuantity()` uses `.textContent()` which returns string, assertion expects exact `'1'`
- Element might return "1 " (with space), " 1", or "Qty: 1" format
- But this test reaches cart checkout, so unlikely blocker for confirmation phase
- Catches earlier in test sequence

**Impact**: LOW-MEDIUM - Would fail before confirmation tests  
**Related Vulnerabilities**:
- Vulnerability 5: CartPage Quantity Detection

---

## 3. File Impact Matrix

### Required Modifications (Allow List)

| File | Component | Risk Level | Evidence | Action |
|------|-----------|-----------|----------|--------|
| `tests/pages/OrderConfirmationPage.js` | Selector definitions (lines 8-11) | **HIGH** | H1, H2 - Unvalidated selectors | **MUST INSPECT** |
| `tests/pages/OrderConfirmationPage.js` | Text extraction methods (lines 19-40) | **HIGH** | H2, H3 - Null handling missing | **MUST FIX** |
| `tests/pages/CheckoutPage.js` | Post-finish navigation (line 35) | **MEDIUM** | H4 - Timing concern | **VALIDATE** |
| `tests/pages/CartPage.js` | Quantity detection (lines 17-24) | **MEDIUM** | H5 - Format mismatch | **VALIDATE** |
| `tests/complete-checkout.spec.js` | Test assertions (lines 72-86) | **MEDIUM** | H3 - Logic dependencies | **REVIEW** |

### Reference Only (Do Not Modify)

| File | Reason |
|------|--------|
| `tests/pages/BasePage.js` | Reference for `getText()` implementation |
| `tests/pages/LoginPage.js` | Not involved in failure point |
| `tests/pages/InventoryPage.js` | Not involved in failure point |
| `tests/login.spec.js` | Independent test suite |
| `tests/checkout.spec.js` | Independent test suite |
| `playwright.config.js` | Configuration reference |

---

## 4. Ordered Investigation & Stabilization Steps

### Phase 1: Evidence Gathering (Steps 1-3)
**Goal**: Collect concrete evidence about selectors and element structure

**Step 1: Inspect Order Confirmation Page Structure**
- **Action**: Run test in headed mode and pause at confirmation page
- **Verification**: 
  - Screenshot page DOM
  - Document actual CSS classes present
  - Document actual data-test attribute values
  - List all text element selectors and content
- **Acceptance**: Clear evidence of confirmation page HTML structure
- **Estimated Effort**: 15 minutes

**Step 2: Document Actual Page Selectors**
- **Action**: Create reference document comparing assumed vs. actual selectors
- **Verification**:
  - List assumed selectors: `.complete-header`, `.complete-text`, `[data-test="confirmation-message"]`, `[data-test="back-to-products"]`
  - List actual selectors found on page
  - Note any variations between browsers
- **Acceptance**: Complete mapping of assumed vs. actual selectors
- **Estimated Effort**: 10 minutes

**Step 3: Verify Navigation State After Finish Button**
- **Action**: Add page URL logging before confirmation queries
- **Verification**:
  - Confirm URL changes after finish button click
  - Confirm page contains expected elements
  - Document any async loading patterns
- **Acceptance**: Timing behavior validated or identified as issue
- **Estimated Effort**: 10 minutes

### Phase 2: Hypothesis Validation (Steps 4-5)
**Goal**: Confirm which hypotheses are correct

**Step 4: Validate Selector Hypotheses (H1 & H2)**
- **Action**: Query actual page using discovered selectors
- **Verification**:
  - Test CSS class selectors in browser console
  - Test data-test attribute selectors in browser console
  - Document which selectors work and which fail
  - Count elements matched by each selector
- **Acceptance**: Clear evidence of H1 or H2 (or both)
- **Estimated Effort**: 10 minutes

**Step 5: Validate Text Content Hypotheses (H3 & H5)**
- **Action**: Extract text content using actual selectors
- **Verification**:
  - Document exact text content for confirmation messages
  - Document text formatting (spaces, line breaks, etc.)
  - Document quantity text format
  - Compare against test expectations
- **Acceptance**: Clear evidence of H3, H5, or neither
- **Estimated Effort**: 10 minutes

### Phase 3: Fix Planning (Steps 6-8)
**Goal**: Plan precise fixes based on evidence

**Step 6: Create Selector Correction Map**
- **Action**: Document required selector updates
- **Verification**:
  - Map each incorrect selector to correct selector
  - Identify selectors requiring multiple elements queries
  - Plan fallback selector strategies if needed
- **Acceptance**: Complete mapping ready for implementation
- **Estimated Effort**: 5 minutes

**Step 7: Plan Code Modifications**
- **Action**: Detail specific code changes needed
- **Verification**:
  - Line-by-line changes for OrderConfirmationPage.js
  - Null-checking pattern for getText() results
  - String formatting normalization if needed
  - Navigation timing adjustments if needed
- **Acceptance**: Detailed modification plan documented
- **Estimated Effort**: 15 minutes

**Step 8: Plan Test Verification Script**
- **Action**: Create validation test approach
- **Verification**:
  - Define test execution approach
  - Define success criteria
  - Define logging/debugging output format
  - Plan screenshot/trace collection
- **Acceptance**: Verification approach documented
- **Estimated Effort**: 10 minutes

---

## 5. Acceptance Criteria

### Functional Acceptance Criteria
1. **Test Completion**: `complete-checkout.spec.js` passes in all 5 browser configurations
2. **All Steps Execute**: All 15 steps in test flow execute without errors
3. **Order Confirmation**: Step 12-15 assertions pass:
   - Thank you message verified
   - Dispatch message verified
   - Back Home button visible
   - Return to inventory successful
4. **URL Transitions**: Correct URLs at each page transition

### Code Quality Acceptance Criteria
1. **Null Handling**: All `getText()` calls validated before string operations
2. **Selector Accuracy**: All selectors match actual DOM elements with evidence
3. **Error Messages**: Clear assertion failure messages if verification fails
4. **Comments**: Updated code comments reflecting actual selector values

### Test Stability Acceptance Criteria
1. **Pass Rate**: 100% pass rate across all 5 browser types (3 desktop + 2 mobile)
2. **Consistency**: 10 consecutive test runs all pass
3. **Timing**: Test completes within expected time frame (no excessive waits)
4. **No Flakes**: Zero intermittent failures in acceptance runs

---

## 6. Rollback Criteria

### Automatic Rollback Triggers (STOP implementation)
1. **Selector Validation Fails**: More than 50% of assumptions prove incorrect
   - **Evidence**: Step 4-5 findings show fundamental DOM structure different than expected
   - **Action**: Halt; re-evaluate test approach vs. application changes

2. **Page Structure Unchanged**: Application confirmation page significantly restructured
   - **Evidence**: If no `.complete-header`/`.complete-text` or data-test attributes exist at all
   - **Action**: Halt; assess if application or test approach needs major revision

3. **Multiple Hypothesis Confirmed**: Three or more independent root causes identified
   - **Evidence**: H1 AND H3 AND H4 all confirmed issues
   - **Action**: Halt; re-prioritize and plan phased approach

### Conditional Rollback Triggers (PAUSE for review)
1. **Selectors Partially Incorrect**: 25-50% of selectors need updates
   - **Evidence**: Some work, some don't
   - **Action**: Review; may indicate environmental or version-specific issues

2. **Timing Issues Severe**: H4 proves to be blocking issue
   - **Evidence**: Step 3 reveals race condition pattern
   - **Action**: Pause; assess whether to add extra waits or architecture change

3. **Multiple Fixture Failures Cascade**: Fixing selectors breaks other tests
   - **Evidence**: Changes to page objects impact other test suites
   - **Action**: Pause; review impact matrix; adjust approach

---

## 7. Validation Commands and Required Evidence

### Command Set 1: Pre-Implementation Validation
```bash
# Run test in debug/headed mode to inspect confirmation page
npm run test:headed -- complete-checkout.spec.js

# Expected Evidence:
# - Screenshots of order confirmation page
# - Browser console inspection of selectors
# - Actual DOM element references
```

### Command Set 2: Selector Discovery
```bash
# After opening confirmation page in headed test, inspect via browser:
# In browser console:
# document.querySelectorAll('.complete-header')          // Check CSS class
# document.querySelectorAll('[data-test="confirmation-message"]')  // Check data-test
# document.querySelectorAll('[data-test="back-to-products"]')      // Check button
# Array.from(document.querySelectorAll('[class*="complete"]'))     // Find similar classes
```

### Command Set 3: Text Content Inspection
```bash
# In browser console at confirmation page:
# document.querySelector('.complete-header')?.textContent
# document.querySelector('.complete-text')?.textContent
# document.querySelector('[data-test="confirmation-message"]')?.textContent
# JSON.stringify({text: el.textContent, html: el.innerHTML})  // For formatting
```

### Command Set 4: Post-Implementation Validation
```bash
# Run complete checkout test
npm test -- complete-checkout.spec.js

# Expected Evidence:
# - All 5 browser configurations pass
# - HTML report shows all 15 steps completed
# - No assertion errors
```

### Command Set 5: Stability Validation
```bash
# Run test 10 times to check for flakes
for i in {1..10}; do npm test -- complete-checkout.spec.js; done

# Expected Evidence:
# - 10/10 passes
# - No intermittent failures
# - Consistent execution time
```

### Command Set 6: Regression Validation
```bash
# Run all test suites to ensure no side effects
npm test

# Expected Evidence:
# - login.spec.js passes (7 steps)
# - checkout.spec.js passes (6 steps)
# - complete-checkout.spec.js passes (15 steps)
# - sample.spec.js passes (3 steps or reference)
```

### Required Evidence Artifacts
1. **Pre-Fix Evidence**:
   - Screenshot of order confirmation page
   - Browser console output showing selector queries
   - List of actual vs. assumed selectors
   - Text content samples from confirmation page

2. **Post-Fix Evidence**:
   - Test execution report (HTML format)
   - All 5 browser traces/artifacts
   - 10x stability run logs
   - Regression test results

3. **Decision Points**:
   - Evidence from Step 1-5 (investigation phase)
   - Hypothesis validation report
   - Impact assessment before implementation

---

## 8. Residual Risks and Follow-Ups

### Residual Risk 1: Application Changes Post-Fix
**Risk Level**: MEDIUM  
**Description**: Saucedemo.com application update could change selectors again  
**Mitigation**: Document selector rationale; maintain reference links  
**Follow-Up**: Monitor test failing for selector drift indicator

### Residual Risk 2: Timing Edge Cases Not Covered
**Risk Level**: MEDIUM  
**Description**: `waitForNav('networkidle')` may still miss async operations under high load  
**Mitigation**: Step 3 validation should reveal this; add extra waits if needed  
**Follow-Up**: Consider adding explicit element wait instead of just networkidle

### Residual Risk 3: Mobile-Specific Rendering Issues
**Risk Level**: LOW-MEDIUM  
**Description**: Mobile browsers (mobile-chrome, mobile-safari) might render elements differently  
**Mitigation**: Evidence gathering includes mobile screenshots  
**Follow-Up**: If mobile fails separately, add platform-specific selectors

### Residual Risk 4: Text Formatting Fragility
**Risk Level**: LOW  
**Description**: String contains() assertions fragile to whitespace changes  
**Mitigation**: Step 5 evidence gathering validates current format  
**Follow-Up**: Consider regex-based matching instead of literal string matching

### Residual Risk 5: Page Object Pattern Limitations
**Risk Level**: LOW  
**Description**: Current page object abstraction might hide async issues  
**Mitigation**: Direct Playwright queries in evidence gathering  
**Follow-Up**: Refactor if timing issues emerge during testing

---

## Follow-Up Tasks (Post-Stabilization)

### Short-Term (Immediately After Fix)
1. **Root-Cause Documentation**: Update research file with discovered root causes
2. **Runbook Creation**: Document selector values and page structure for future maintenance
3. **CI/CD Monitoring**: Enable test alerts for selector-related failures
4. **Code Review**: Have team member validate selector choices

### Medium-Term (Next Sprint)
1. **Test Coverage Expansion**: Add tests for other confirmation scenarios (shipping address, order ID)
2. **Selector Maintenance Guide**: Create guide for updating selectors on application changes
3. **Performance Baseline**: Document test performance metrics
4. **Browser Coverage Review**: Evaluate if all 5 browser configs necessary

### Long-Term (Future Maintenance)
1. **Triage Protocol**: Document decision tree for selector failures vs. timing vs. other issues
2. **Automated Selector Validation**: Consider framework extension to validate selectors at startup
3. **Application API Testing**: Assess if E2E tests should supplement with API tests
4. **Documentation**: Update test framework documentation with this case study

---

## Implementation Order Summary

```
Phase 1: Evidence Gathering (40 min total)
  ├─ Step 1: Inspect confirmation page (15 min)
  ├─ Step 2: Document selector mapping (10 min)
  └─ Step 3: Verify navigation timing (10 min)
       ↓
Phase 2: Hypothesis Validation (20 min total)
  ├─ Step 4: Validate selector hypotheses (10 min)
  └─ Step 5: Validate text content hypotheses (10 min)
       ↓
Phase 3: Fix Planning (30 min total)
  ├─ Step 6: Create selector correction map (5 min)
  ├─ Step 7: Plan code modifications (15 min)
  └─ Step 8: Plan test verification script (10 min)
       ↓
IMPLEMENTATION GATE: Proceed only if Phase 1-2 evidence is clear
```

---

## Sign-Off Checklist (Planning Phase)

- [ ] All hypotheses ranked and prioritized
- [ ] Evidence requirements clearly defined
- [ ] File impact matrix reviewed and approved
- [ ] Investigation steps sequenced correctly
- [ ] Acceptance criteria measurable and testable
- [ ] Rollback triggers identified and clear
- [ ] Validation commands documented
- [ ] Residual risks identified
- [ ] Ready for implementation phase approval
