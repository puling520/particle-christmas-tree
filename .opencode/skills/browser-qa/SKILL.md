---
description: Verify the Particle Christmas web experience in a real
  browser, capture visual evidence, test interactions, and report
  defects.
name: browser-qa
---

# Browser QA Skill

## Workflow

1.  Read `TESTING.md`.
2.  Start the app using the actual scripts in package.json.
3.  Open it in a real browser using Playwright or available browser
    tooling.
4.  Check console errors, failed requests, WebGL initialization and
    viewport overflow.
5.  Capture screenshots for intro, heart, morph midpoint, tree,
    decoration/outro.
6.  Test pointer movement, click pulse, drag, zoom, pause, resume,
    replay and reset.
7.  Repeat at desktop and mobile viewport sizes.
8.  Test production build preview.

## Defect handling

-   Reproduce before changing code.
-   Fix root causes rather than hiding errors.
-   Re-run the failing test after each fix.
-   Keep screenshots and test logs in a predictable `artifacts/`
    directory.
-   Never claim a test passed unless it actually ran and passed.

## Report

List test commands, browser/device viewport, pass/fail, screenshot
paths, performance observations and remaining issues.
