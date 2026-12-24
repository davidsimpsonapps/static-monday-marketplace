---
title: "API calls without a valid API-Version header now rejected with API_VERSION_REQUIRED"
date: 2026-12-24
topic: developer-docs
lede: "The API versioning docs now say calls without a valid `API-Version` header are rejected with HTTP `400` and `API_VERSION_REQUIRED`. Some existing apps and accounts still get a default version plus an `API_VERSION_REQUIRED_SOON` warning."
---

The [API versioning page](https://developer.monday.com/api-reference/docs/api-versioning) now defines what counts as a valid value: a version name in the form `YYYY-MM` with month `01`, `04`, `07` or `10` (for example `2026-10`), or a version type: `current`, `release_candidate` or `maintenance`. Values such as `2024-02`, `2023` or `default` count as a missing header.

Calls with no valid version are handled in two ways. Some existing apps and accounts receive version `2026-10` or `2026-07` and an `API_VERSION_REQUIRED_SOON` warning under `extensions.warnings`. All other calls get HTTP `400` with `API_VERSION_REQUIRED`. The docs say the first case is temporary and should not be relied on. Adding a valid header removes the warning.

The page also repeats that `current` moves to a new version every quarter, so production apps should pin a dated version.

### Error handling page

The [error handling page](https://developer.monday.com/api-reference/docs/error-handling) adds `API_VERSION_REQUIRED` (HTTP `400`) to its list of common errors. It removes the `InvalidVersionException` entry (HTTP `200`).
