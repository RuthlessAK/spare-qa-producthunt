# Product Hunt – Test Strategy

**Role/context:** Sole QA engineer responsible for quality from discovery and risk assessment through CI and production monitoring.

## Quality priorities

| Priority | Area | Why it matters / approach |
|---|---|---|
| P0 | Core discovery | Homepage feed, post detail and ranking data are the product's primary value. Validate that users can discover a post and understand its core information. |
| P0 | Authentication and authorisation | Protect account and developer data. Cover missing, invalid, expired and insufficient-scope credentials; verify that private data and mutations are inaccessible without the required permissions. |
| P1 | Search and topics | These are alternate discovery paths. Validate query handling, relevant results, empty states and navigation. |
| P1 | GraphQL contract and data integrity | Validate required fields, nullability, pagination, error shape and compatibility for clients consuming the public API. |
| P1 | Abuse resistance | Check input validation, query complexity/rate limits and safe error handling using controlled, authorised tests. |
| P2 | Performance and resilience | Monitor key read paths, media loading and graceful handling of dependency/network failures. |
| P2 | Accessibility and responsive UX | Check keyboard access, semantic labels, contrast and critical journeys at desktop and mobile sizes. |

## Test approach

- **API (Bun + TypeScript):** Fast checks for core queries, pagination, schema selections, authentication failures and error handling. Use isolated requests, bounded timeouts and environment-based secrets.
- **E2E (Playwright):** A small smoke suite for homepage discovery, search, post details, topics and primary navigation. Use role-based locators, web-first assertions and deterministic setup; do not use fixed sleeps or swallow assertion failures.
- **Exploratory/security:** Explore state transitions and negative paths that are difficult to predict in automation. Record steps, expected/actual behaviour, evidence, impact and confidence. Stay within documented API access and approved credentials.
- **CI:** Run API tests on every change; run headless Chromium smoke tests on pull requests and scheduled runs. Preserve traces, screenshots and JUnit output on failure. Treat flaky tests as defects to investigate, not as acceptable noise.

## Release and production signals

Block release on P0 failures, critical security findings or material data-integrity regressions. Track availability and latency of homepage, post-detail and GraphQL read paths; monitor error rates, rate-limit responses, authentication failures and synthetic journey success. Review schema changes and production incidents to continuously adjust coverage.

## Assignment scope and trade-offs

For this time-boxed exercise, automate the highest-value read-only journeys and representative GraphQL queries. Write mutations, exhaustive role/scope matrices, full accessibility coverage, load testing and multi-browser coverage require approved test accounts/environments and are follow-up work. This keeps the initial suite focused, maintainable and safe to run against a public service.
