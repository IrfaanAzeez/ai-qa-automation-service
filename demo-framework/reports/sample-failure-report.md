# Test Run Report — Plain-Language Summary

> **SAMPLE REPORT** — generated from clearly labelled sample failure data
> (`scripts/sample-failure-results.json`) to demonstrate the diagnostics output.
> These are not real failures from the demo suite.

- **Generated:** 2026-12-28T16:28:03.223Z
- **Source:** `scripts/sample-failure-results.json`
- **Result:** 1 passed, 3 failed, 0 skipped (of 4 tests)

## ❌ Failures needing attention

Each failure below is classified automatically (rule-based triage), with the likely cause and the recommended next action in plain language. An AI prompt template is included per failure for an optional second-opinion analysis.

### Failure summary by category

- **Locator / element not found:** 1
- **Assertion / behaviour change:** 1
- **Authentication / access:** 1

### 1. sample/ui/checkout.spec.ts › a customer can buy a product end to end

- **Category:** Locator / element not found
- **File:** `sample/ui/checkout.spec.ts` · **Project:** ui-chromium
- **Likely cause:** The test could not find the element it was looking for (or found more than one). The UI most likely changed — a renamed label, a moved/removed control, or a new element matching the same locator.
- **Next action:** Open the trace/screenshot from the run, compare with the current screen, and update the page object locator (prefer a stable data-test attribute). If the element is genuinely missing, raise a product bug.

<details><summary>Technical error detail</summary>

```
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for getByTestId('checkout')
  - locator resolved to <button data-test="checkout">Checkout</button>
  - attempting click action
  - element is not visible
```

</details>

<details><summary>AI second-opinion prompt (optional, paste into your approved LLM)</summary>

```text
You are a senior QA automation engineer. Analyse this Playwright test failure.
Test: sample/ui/checkout.spec.ts › a customer can buy a product end to end
Auto-classified category: Locator / element not found
Error:
TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for getByTestId('checkout')
  - locator resolved to <button data-test="checkout">Checkout</button>
  - attempting click action
  - element is not visible

Answer in plain language for a non-technical stakeholder:
1. Most likely root cause (product bug, test bug, test data, or environment) and why.
2. The single most useful next check to confirm it.
3. A suggested fix, and whether the test or the product should change.
Do not invent details that are not in the error above.
```

</details>

### 2. sample/ui/checkout.spec.ts › order total includes tax

- **Category:** Assertion / behaviour change
- **File:** `sample/ui/checkout.spec.ts` · **Project:** ui-chromium
- **Likely cause:** The application behaved differently from what the test expected — for example different text, a different total, or a different page than expected. Either the product changed intentionally (test needs updating) or this is a real regression.
- **Next action:** Compare expected vs actual in the error below with the product owner/change log. If the change was intentional, update the expectation; if not, file a defect with the screenshot and trace.

<details><summary>Technical error detail</summary>

```
Error: expect(locator).toContainText(expected) failed
Locator: getByTestId('total-label')
Expected substring: "Total: $32.39"
Received string:    "Total: $29.99"
```

</details>

<details><summary>AI second-opinion prompt (optional, paste into your approved LLM)</summary>

```text
You are a senior QA automation engineer. Analyse this Playwright test failure.
Test: sample/ui/checkout.spec.ts › order total includes tax
Auto-classified category: Assertion / behaviour change
Error:
Error: expect(locator).toContainText(expected) failed
Locator: getByTestId('total-label')
Expected substring: "Total: $32.39"
Received string:    "Total: $29.99"

Answer in plain language for a non-technical stakeholder:
1. Most likely root cause (product bug, test bug, test data, or environment) and why.
2. The single most useful next check to confirm it.
3. A suggested fix, and whether the test or the product should change.
Do not invent details that are not in the error above.
```

</details>

### 3. sample/api/orders.spec.ts › GET /orders returns the signed-in user's orders

- **Category:** Authentication / access
- **File:** `sample/api/orders.spec.ts` · **Project:** api
- **Likely cause:** The test account could not sign in, or the session/permissions changed. Common causes: expired or rotated test credentials, a locked account, or a permission change in the latest release.
- **Next action:** Verify the test account can log in manually in this environment, check whether credentials were rotated, and confirm the account still has the required role/permissions.

<details><summary>Technical error detail</summary>

```
Error: expect(received).toBe(expected) // Object.is equality
Expected: 200
Received: 401
Response body: {"error": "unauthorized - token expired"}
```

</details>

<details><summary>AI second-opinion prompt (optional, paste into your approved LLM)</summary>

```text
You are a senior QA automation engineer. Analyse this Playwright test failure.
Test: sample/api/orders.spec.ts › GET /orders returns the signed-in user's orders
Auto-classified category: Authentication / access
Error:
Error: expect(received).toBe(expected) // Object.is equality
Expected: 200
Received: 401
Response body: {"error": "unauthorized - token expired"}

Answer in plain language for a non-technical stakeholder:
1. Most likely root cause (product bug, test bug, test data, or environment) and why.
2. The single most useful next check to confirm it.
3. A suggested fix, and whether the test or the product should change.
Do not invent details that are not in the error above.
```

</details>

### Tests that passed

- ✅ sample/api/orders.spec.ts › GET /health returns ok

---
_Generated by `scripts/diagnose.mjs` — rule-based triage plus an LLM prompt template. No live AI model runs in this script and no data leaves your machine._
