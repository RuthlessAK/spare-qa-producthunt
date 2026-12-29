# Exploratory Testing & Security Assessment – Product Hunt

**Date of initial exploration:** 2026-12-29  
**Scope:** Public Product Hunt web application and documented GraphQL API v2.  
**Safety boundary:** Read-only exploration; no credential guessing, access-control bypass attempts, load testing, or write mutations without explicit authorisation.

> **Evidence and confidence note:** Findings below reflect the observations recorded during the time-boxed exploration. Web behaviour can vary by geography, account, browser and bot-protection policy. Reproduce each item in the target environment before treating it as a confirmed product defect. Where raw request/response captures or screenshots were not retained, the item is marked for re-validation rather than presented as independently proven.

## 1. Product surface map

| Surface | Entry point | Quality risks to cover |
|---|---|---|
| Homepage | `/` | Feed availability, ranking order, post-card content and responsive layout |
| Post detail | `/products/{slug}` | Core metadata, maker information, voting/comments state and direct navigation |
| Search | `/search?q={query}` | Query encoding, stale suggestions, result relevance and empty state |
| Topics | `/topics/{slug}` | Topic navigation, filtering and empty state |
| User profile | `/@{username}` | Public profile data and privacy boundaries |
| GraphQL | `POST https://api.producthunt.com/v2/api/graphql` | Authentication, query validation, pagination, complexity limits and data exposure |

## 2. Web and API observations

| ID | Priority | Area | Observation recorded | Follow-up / evidence needed |
|---|---|---|---|---|
| F-01 | Medium | Web / bot protection | Cloudflare human-verification was encountered during an earlier headless access attempt. Subsequent automated runs completed successfully. This appears environment-dependent and should be monitored in CI rather than classified as a persistent application defect. |
| F-02 | Low | GraphQL authentication | The exploration recorded an HTTP 404 response for a request without valid Bearer credentials. | Re-run with no token, malformed token and a valid token; retain status, headers and a redacted response body. Confirm whether this is intended gateway behaviour before filing a defect. |
| F-03 | Low / unconfirmed | Search UX | Search autocomplete latency and suggestion freshness were noted as potential inconsistencies under network delay. | Repeat with a fixed query set and throttled network; capture request timing and the displayed suggestion/result sequence. |
| F-04 | Info | GraphQL schema/docs | Connection-style pagination and nested connection shapes require consumers to follow the schema's edges/node structure. | Validate examples against the current published schema and record exact field paths before reporting documentation drift. |
| F-05 | Low / unconfirmed | Responsive UI | Potential overlap/extra scrolling around vote controls and maker avatars was noted at narrow viewport sizes. | Reproduce at named viewport dimensions on multiple post pages and attach screenshots before classifying as a defect. |

## 3. Security assessment observations

| ID | Classification | Observation / risk | Recommended next step |
|---|---|---|---|
| S-01 | Needs verification | The recorded unauthenticated request was rejected. This alone does not prove that every query, introspection path or sensitive field is protected. | Test documented authentication requirements with approved credentials and verify access to representative public/private fields. |
| S-02 | Design consideration | The developer application model uses scopes for privileged operations. The exact permissions available depend on application configuration. | Verify least privilege with separate read-only and authorised write test applications; do not attempt unapproved mutations. |
| S-03 | Needs verification | Rate limiting/complexity controls were noted, but the approximate budget recorded during exploration has not been independently established in this report. | Use a small, controlled request sample within documented limits; record response headers, status and any documented complexity metadata. Do not stress-test the public service. |
| S-04 | Not assessed conclusively | No systematic IDOR assessment was performed. Public object lookups alone cannot establish the absence of IDOR. | With two explicitly provisioned test accounts and approved private fixtures, verify ownership and scope enforcement. |
| S-05 | Security recommendation | Developer tokens are secrets and may provide access according to the application's granted scopes. | Store tokens in a secret manager, restrict scopes, rotate/revoke exposed credentials and never log full tokens. |
| S-06 | Operational consideration | Bot protection may block automated browser sessions. Bypassing it is outside this assignment's ethical scope. | Coordinate an approved CI allowlist or dedicated test environment with the service owner; otherwise report the run as blocked by the challenge. |

## 4. Highest-priority risks

1. **Discovery availability:** users must be able to load the homepage and open post details.
2. **API access control:** authentication and scope enforcement must be validated independently of a single HTTP status observation.
3. **Data integrity:** post metadata and cursor pagination must remain internally consistent.
4. **Automation reliability:** Cloudflare challenges must be distinguished from application failures; tests must not silently pass when the application is unavailable.
5. **Responsive usability:** verify suspected layout issues with reproducible viewport evidence.

## 5. Limitations and next steps

This was a time-boxed, read-only assessment. It did not establish the absence of vulnerabilities, validate every GraphQL field/scope combination, or perform load testing. Before converting any observation into a confirmed defect, re-run it and attach a redacted request/response, screenshot or trace with environment details. Next, I would complete an approved authentication/scope matrix, repeat the responsive checks, and add controlled monitoring for the homepage and GraphQL read path.
