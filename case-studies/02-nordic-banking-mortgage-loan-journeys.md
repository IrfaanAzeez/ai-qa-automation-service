# Case Study: AI-Assisted Test Automation for Nordic Banking Mortgage & Loan Journeys

*Anonymised summary of real work. Institution name, systems, and internal
details withheld; platforms described generically.*

## The problem

Mortgage and loan journeys are among the highest-risk flows in banking:
long, multi-step applications, strict regulatory requirements, and
integration with core-banking and loan-origination systems where a small
change can break an application halfway through. Manual regression across
these journeys is slow and error-prone, yet a defect here is not a cosmetic
bug — it can block a customer's home purchase or create a compliance issue.

## My role

AI Test Automation Engineer, responsible for building and evolving the
automated test suite for mortgage/loan journeys, including how AI tooling
is used safely inside a regulated environment.

## The approach

1. **End-to-end journey automation with Playwright + TypeScript.** Critical
   application journeys automated in a real browser, structured with page
   objects and reusable fixtures so new loan products and variants could be
   covered without rewriting the suite.
2. **API testing alongside the UI.** REST APIs verified directly
   (status codes, response contracts, error handling) with tools such as
   Postman/Bruno and automated API checks, so backend/integration defects
   are caught in minutes instead of surfacing as broken screens.
3. **Integration awareness.** Tests designed around the reality of
   core-banking and loan systems: controlled test data, environment
   awareness, and assertions on the business outcome (application state),
   not just on what a screen displays.
4. **AI-assisted testing, with guardrails.** AI tooling (including
   MCP-based integrations with the team's issue/test management tools,
   prompt engineering, and AI coding assistants) used to draft tests,
   analyse failures, and summarise results faster — with every AI output
   reviewed and verified by an engineer before it is trusted. In a
   regulated bank, AI accelerates the work; it does not sign it off.
5. **CI execution and evidence.** Suites run in the pipeline
   (GitHub Actions/Jenkins) with traces and screenshots captured on
   failure, so a broken journey comes with evidence a developer — or an
   auditor — can follow.

## Stack

Playwright · TypeScript/JavaScript · REST API testing (Postman, Bruno,
REST Assured patterns) · GitHub Actions / Jenkins · Git ·
AI-assisted testing (MCP integrations, prompt engineering, AI coding tools)

## Outcome

- Critical mortgage/loan journeys protected by automated end-to-end and
  API tests running in CI, instead of relying on manual regression alone.
- Faster, evidence-backed failure diagnosis: trace + screenshot + a
  plain-language summary, rather than a bare red build.
- An AI-assisted workflow that fits a regulated environment — speed from
  AI, accountability from engineers.

## What a client gets from this experience

- Automation designed for regulated, integration-heavy products — fintech,
  banking, insurance, and any journey where "mostly works" is not enough.
- UI + API coverage together, so you find defects at the cheapest layer.
- AI-assisted speed with honest limits: what AI did, what a human verified,
  and what still needs your team's judgement.

*Want this applied to your product? Start with a fixed-price QA Audit — see
the packages in the portfolio overview.*
