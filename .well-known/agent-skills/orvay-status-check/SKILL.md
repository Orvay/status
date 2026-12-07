---
name: orvay-status-check
description: Check whether Orvay or one of its components is down, and read open incidents.
---

# Checking Orvay's status

1. GET https://status.orvayos.com/api/v2/summary.json. No key, no rate limit beyond GitHub Pages' own, CORS open.
2. `status.indicator` is `none` when everything measured works; `minor`, `major` or `critical` otherwise. `status.description` says it in a sentence.
3. For one component, find it in `components` by `id` (for example `sign-in`, `agent-runs`, `checkout-and-billing`) and read `status`: `operational`, `degraded_performance`, `partial_outage`, `major_outage`, or `unknown` when the last check could not run.
4. Open incidents are in `incidents`, each with a `shortlink` to its page.
5. If the host does not answer, read https://raw.githubusercontent.com/Orvay/status/gh-pages/api/v2/summary.json instead: the same file, served by GitHub.

Do not infer a cause from a state. https://status.orvayos.com/ says, row by row, what each check can and cannot see.
