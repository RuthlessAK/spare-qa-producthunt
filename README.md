# Spare QA Engineering Assignment – Product Hunt

Take-home assignment for the Spare QA Engineer role. Product Hunt is treated as a newly shipped product whose quality is owned end-to-end.

## Stack

- Runtime/package manager: **Bun**
- E2E: **Playwright Test** with TypeScript
- API: TypeScript + Bun's native test runner and `fetch`

## Repository structure

```text
.
├── README.md
├── docs/
│   ├── TEST_STRATEGY.md
│   └── FINDINGS.md
├── e2e/
│   ├── playwright.config.ts
│   ├── package.json
│   ├── .env.example
│   └── tests/
│       ├── homepage.spec.ts
│       ├── search.spec.ts
│       ├── post-detail.spec.ts
│       ├── topics.spec.ts
│       └── navigation.spec.ts
├── api-tests/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── client.ts
│       ├── types.ts
│       └── tests/
│           ├── posts.test.ts
│           ├── topics.test.ts
│           ├── users.test.ts
│           └── errors.test.ts
└── scripts/setup.sh
```

## Prerequisites

- Bun 1.1 or later
- Node.js 20 or later (Playwright browser support)
- A Product Hunt developer token for API tests: https://www.producthunt.com/v2/oauth/applications

## Setup

```bash
# Install API dependencies
cd api-tests
cp .env.example .env
# Add PRODUCTHUNT_TOKEN to api-tests/.env
bun install

# Install E2E dependencies and Chromium
cd ../e2e
bun install
bunx playwright install chromium
```

## Run tests

Run API tests with Bun's built-in test runner:

```bash
cd api-tests
bun test
```

Run E2E tests with **Playwright's test runner** (not `bun test`):

```bash
cd e2e
bun run test
```

Useful E2E commands:

```bash
bun run test --headed
bun run test --debug
bun run test --list
bun run report
```

The E2E suite is headless by default. It uses Playwright's auto-waiting and web-first assertions; it does not use fixed `waitForTimeout` sleeps. Product Hunt may present a Cloudflare challenge to some CI environments. A challenge is an environment/access limitation, not a successful product-page assertion; the affected test should fail with its trace and screenshot attached.

## CI commands

```bash
# From repository root
cd api-tests && bun test
cd ../e2e && bun run test --reporter=line
```

Set `PRODUCTHUNT_TOKEN` as a CI secret. Do not commit `.env` files or tokens. Install Chromium in the CI job with `bunx playwright install --with-deps chromium` where supported.

## Test coverage

The automated scope is intentionally limited to the requested **5–8 E2E scenarios** and **5–8 API tests**. E2E focuses on homepage discovery, search, post details, topic browsing and primary navigation. API coverage focuses on posts, pagination, topics, user lookup and invalid-credential handling.

## Findings

See [`docs/FINDINGS.md`](docs/FINDINGS.md). Findings distinguish direct observations from hypotheses or items requiring further verification. Reproduce and re-check environment-dependent observations before treating them as confirmed product defects.

## Architecture decisions

1. **Thin typed API client:** one `GraphQLClient` centralises authentication, request handling and error normalisation without adding a GraphQL client dependency.
2. **Separate runners:** API tests use `bun test`; E2E tests use `playwright test`. Playwright's `test.describe()` must be loaded by Playwright Test, not Bun's native runner.
3. **Risk-based E2E scope:** a small number of critical discovery journeys are prioritised over broad, shallow checks.
4. **Strict assertions:** missing critical controls or content should fail rather than silently pass through optional checks or swallowed assertion errors.
5. **Secret handling:** the developer token is read from the environment and excluded from version control.

## What I would do with more time

- Add a CI workflow with separate API and E2E jobs, artifacts, and secret management.
- Add schema-diff/contract checks against a versioned GraphQL schema.
- Expand negative authorization tests using accounts and scopes explicitly provisioned for testing.
- Add accessibility checks and a small cross-browser/mobile matrix.
- Add controlled performance tests and production synthetic monitoring.
- Stabilise UI tests against a dedicated test environment or approved CI access path if bot protection blocks headless traffic.

## AI usage

AI assistants were used for scaffolding and documentation refinement. The submitted code and test decisions should be reviewed and understood by the candidate before submission, consistent with the assignment instructions.

## Test Execution Results

The automated suites were executed successfully against Product Hunt on December 29, 2026.

| Suite | Tests | Passed | Failed |
|---|---:|---:|---:|
| Playwright E2E | 7 | 7 | 0 |
| Bun API | 7 | 7 | 0 |
| **Total** | **14** | **14** | **0** |

- E2E execution: 20.4 seconds.
- API execution: 4.95 seconds.
- API assertions: 94.

These results represent the execution environment and application behaviour at the time of testing.
