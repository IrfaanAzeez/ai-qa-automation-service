#!/usr/bin/env node
/**
 * Plain-language failure diagnostics for Playwright JSON results.
 *
 * How it works — honestly:
 * 1. Rule-based triage (this script, no API key needed): each failure is
 *    classified by pattern (locator, timeout, assertion, network, auth,
 *    navigation) and matched to a likely cause and a concrete next action.
 * 2. AI-assisted deep-dive (optional): for every failure the report includes
 *    a structured prompt you can paste into an LLM (ChatGPT, Claude, Copilot…)
 *    together with the error and trace, to get a second-opinion root-cause
 *    analysis. No live AI model runs inside this script, and nothing is sent
 *    anywhere — in a client engagement this step can be wired to the client's
 *    approved AI tooling (for example via MCP) under their data policies.
 *
 * Usage:
 *   node scripts/diagnose.mjs [results.json] [output-report.md]
 * Defaults: test-results/results.json -> reports/latest-test-report.md
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const inputPath = resolve(process.argv[2] ?? 'test-results/results.json');
const outputPath = resolve(process.argv[3] ?? 'reports/latest-test-report.md');

const stripAnsi = (s) => String(s ?? '').replace(/\u001b\[[0-9;]*m/g, '');

/** Classification rules, checked in order; first match wins. */
const RULES = [
  {
    category: 'Authentication / access',
    pattern: /\b(401|403)\b|unauthorized|forbidden|locked out|invalid (username|password|credentials)|login (failed|error)/i,
    likelyCause:
      'The test account could not sign in, or the session/permissions changed. Common causes: expired or rotated test credentials, a locked account, or a permission change in the latest release.',
    nextAction:
      'Verify the test account can log in manually in this environment, check whether credentials were rotated, and confirm the account still has the required role/permissions.',
  },
  {
    category: 'Network / backend',
    pattern: /ECONNREFUSED|ECONNRESET|ENOTFOUND|ETIMEDOUT|net::ERR_|fetch failed|socket hang up|status code (5\d\d)|received (500|502|503|504)\b/i,
    likelyCause:
      'The application or an API it depends on was unreachable or returned a server error during the run. This usually points at the environment/backend, not the test itself.',
    nextAction:
      'Check environment and API health for the run window, look at server logs around the failure time, then re-run. If it repeats, raise it as an environment/backend defect with the timestamp attached.',
  },
  {
    category: 'Locator / element not found',
    pattern: /waiting for (locator|getBy|selector)|strict mode violation|resolved to \d+ elements|element\(s\) not found|no element found/i,
    likelyCause:
      'The test could not find the element it was looking for (or found more than one). The UI most likely changed — a renamed label, a moved/removed control, or a new element matching the same locator.',
    nextAction:
      'Open the trace/screenshot from the run, compare with the current screen, and update the page object locator (prefer a stable data-test attribute). If the element is genuinely missing, raise a product bug.',
  },
  {
    category: 'Assertion / behaviour change',
    pattern: /expect\(.*\)\.(toBe|toEqual|toContain|toHaveText|toHaveURL|toBeVisible|toHaveCount)|expected .*received|assertionerror/i,
    likelyCause:
      'The application behaved differently from what the test expected — for example different text, a different total, or a different page than expected. Either the product changed intentionally (test needs updating) or this is a real regression.',
    nextAction:
      'Compare expected vs actual in the error below with the product owner/change log. If the change was intentional, update the expectation; if not, file a defect with the screenshot and trace.',
  },
  {
    category: 'Timeout / slowness',
    pattern: /timeout.*exceeded|test timeout|timed out/i,
    likelyCause:
      'Something took longer than the allowed time — a slow page/API, a heavy environment, or a step waiting on a state that never arrived.',
    nextAction:
      'Check the trace timeline to see which step consumed the time, verify environment performance, and only raise timeouts after confirming the app itself is healthy. Repeated timeouts on the same step usually mean a real performance or stability issue.',
  },
  {
    category: 'Navigation',
    pattern: /page\.goto|navigation|ERR_ABORTED|frame was detached/i,
    likelyCause:
      'The browser could not load or stay on the expected page — a redirect loop, a crashed page, or an unstable route.',
    nextAction:
      'Reproduce the navigation manually in the same environment, check for redirect/auth loops, and review recent routing or deployment changes.',
  },
];

const FALLBACK = {
  category: 'Unclassified',
  likelyCause:
    'The failure did not match a known pattern, so it needs a human (or AI-assisted) look at the full error and trace.',
  nextAction:
    'Open the trace and screenshot, read the first lines of the error, and use the AI prompt template below for a structured second opinion.',
};

function classify(message) {
  for (const rule of RULES) {
    if (rule.pattern.test(message)) return rule;
  }
  return FALLBACK;
}

/** Walk the Playwright JSON report tree collecting every spec result. */
function collectSpecs(suite, trail, out) {
  const title = suite.title ? [...trail, suite.title] : trail;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      const results = t.results ?? [];
      const last = results[results.length - 1] ?? {};
      out.push({
        title: [...title, spec.title].filter(Boolean).join(' › '),
        file: spec.file ?? '',
        project: t.projectName ?? '',
        status: last.status ?? t.status ?? 'unknown',
        durationMs: last.duration ?? 0,
        errors: (last.errors ?? []).map((e) => stripAnsi(e.message ?? e.stack ?? '')),
        retries: Math.max(0, results.length - 1),
      });
    }
  }
  for (const child of suite.suites ?? []) collectSpecs(child, title, out);
  return out;
}

function excerpt(text, maxLines = 12) {
  const lines = stripAnsi(text).trim().split('\n');
  const shown = lines.slice(0, maxLines).join('\n');
  return lines.length > maxLines ? `${shown}\n… (${lines.length - maxLines} more lines in the JSON results)` : shown;
}

function main() {
  let raw;
  try {
    raw = readFileSync(inputPath, 'utf8');
  } catch {
    console.error(`Could not read results file: ${inputPath}`);
    console.error('Run the tests first (npm test), then run this script again.');
    process.exit(1);
  }
  const data = JSON.parse(raw);
  const specs = (data.suites ?? []).flatMap((s) => collectSpecs(s, [], []));

  const passed = specs.filter((s) => s.status === 'passed');
  const failed = specs.filter((s) => ['failed', 'timedOut', 'interrupted'].includes(s.status));
  const skipped = specs.filter((s) => s.status === 'skipped');
  const isSample = Boolean(data._sample_notice);

  const lines = [];
  lines.push('# Test Run Report — Plain-Language Summary');
  lines.push('');
  if (isSample) {
    lines.push('> **SAMPLE REPORT** — generated from clearly labelled sample failure data');
    lines.push('> (`scripts/sample-failure-results.json`) to demonstrate the diagnostics output.');
    lines.push('> These are not real failures from the demo suite.');
    lines.push('');
  }
  lines.push(`- **Generated:** ${new Date().toISOString()}`);
  lines.push(`- **Source:** \`${inputPath.split('/').slice(-2).join('/')}\``);
  lines.push(
    `- **Result:** ${passed.length} passed, ${failed.length} failed, ${skipped.length} skipped ` +
      `(of ${specs.length} tests)`,
  );
  lines.push('');

  if (failed.length === 0) {
    lines.push('## ✅ All tests passed');
    lines.push('');
    lines.push(
      'Every automated check in this run passed. No failures needed triage. ' +
        'The full technical detail (timings, traces) is in the Playwright HTML report.',
    );
    lines.push('');
    lines.push('### What was verified');
    lines.push('');
    for (const s of passed) lines.push(`- ✅ ${s.title} (${(s.durationMs / 1000).toFixed(1)}s)`);
    lines.push('');
  } else {
    lines.push('## ❌ Failures needing attention');
    lines.push('');
    lines.push(
      'Each failure below is classified automatically (rule-based triage), with the ' +
        'likely cause and the recommended next action in plain language. An AI prompt ' +
        'template is included per failure for an optional second-opinion analysis.',
    );
    lines.push('');

    const byCategory = new Map();
    for (const f of failed) {
      const rule = classify(f.errors.join('\n'));
      byCategory.set(rule.category, (byCategory.get(rule.category) ?? 0) + 1);
    }
    lines.push('### Failure summary by category');
    lines.push('');
    for (const [category, count] of byCategory) lines.push(`- **${category}:** ${count}`);
    lines.push('');

    failed.forEach((f, i) => {
      const rule = classify(f.errors.join('\n'));
      lines.push(`### ${i + 1}. ${f.title}`);
      lines.push('');
      lines.push(`- **Category:** ${rule.category}`);
      lines.push(`- **File:** \`${f.file}\`${f.project ? ` · **Project:** ${f.project}` : ''}`);
      if (f.retries > 0) lines.push(`- **Retries:** ${f.retries} (still failing — less likely to be a one-off flake)`);
      lines.push(`- **Likely cause:** ${rule.likelyCause}`);
      lines.push(`- **Next action:** ${rule.nextAction}`);
      lines.push('');
      lines.push('<details><summary>Technical error detail</summary>');
      lines.push('');
      lines.push('```');
      lines.push(excerpt(f.errors.join('\n\n')) || '(no error message captured)');
      lines.push('```');
      lines.push('');
      lines.push('</details>');
      lines.push('');
      lines.push('<details><summary>AI second-opinion prompt (optional, paste into your approved LLM)</summary>');
      lines.push('');
      lines.push('```text');
      lines.push('You are a senior QA automation engineer. Analyse this Playwright test failure.');
      lines.push(`Test: ${f.title}`);
      lines.push(`Auto-classified category: ${rule.category}`);
      lines.push('Error:');
      lines.push(excerpt(f.errors.join('\n'), 20) || '(no error message captured)');
      lines.push('');
      lines.push('Answer in plain language for a non-technical stakeholder:');
      lines.push('1. Most likely root cause (product bug, test bug, test data, or environment) and why.');
      lines.push('2. The single most useful next check to confirm it.');
      lines.push('3. A suggested fix, and whether the test or the product should change.');
      lines.push('Do not invent details that are not in the error above.');
      lines.push('```');
      lines.push('');
      lines.push('</details>');
      lines.push('');
    });

    if (passed.length > 0) {
      lines.push('### Tests that passed');
      lines.push('');
      for (const s of passed) lines.push(`- ✅ ${s.title}`);
      lines.push('');
    }
  }

  lines.push('---');
  lines.push(
    '_Generated by `scripts/diagnose.mjs` — rule-based triage plus an LLM prompt template. ' +
      'No live AI model runs in this script and no data leaves your machine._',
  );
  lines.push('');

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, lines.join('\n'));
  console.log(
    `Report written to ${outputPath} (${passed.length} passed, ${failed.length} failed, ${skipped.length} skipped)`,
  );
}

main();
