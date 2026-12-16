---
title: "Docs detail storage limits, Document DB changes and network allowlist rules for monday code"
date: 2026-12-16
topic: developer-docs
lede: "Developer docs updated several monday code pages: Document DB now runs on Firestore Enterprise with new limits and a rolling 24-hour reset, `monday.storage.searchItem` was removed from the docs, and storage values must be non-empty strings."
---

### Document DB

The [Document DB page](https://developer.monday.com/apps/docs/document-db) says the database is now built on Google Cloud Firestore Enterprise with MongoDB compatibility, and that apps can create their own indexes using standard MongoDB index commands. A maximum document size of 16 MiB was added. Reads and writes are now counted in Firestore data units: one read unit per 4 KiB scanned and one write unit per 1 KiB written. Daily operation limits now apply over a rolling 24-hour window instead of resetting at midnight Pacific Time.

### Key-value storage

The [`monday.storage` page](https://developer.monday.com/apps/docs/mondaystorage) and the [monday code SDK page](https://developer.monday.com/apps/docs/monday-code-javascript-sdk) now state a maximum TTL of 30 days and say there is no total size, key-count or daily quota limit. Values must be non-empty strings, so objects, numbers and booleans need `JSON.stringify()`. The `searchItem` example was removed from the `monday.storage` page.

Using the same key across `shared: false` and `shared: true` storage returns `409 Conflict`. Viewers can read keys but get `403 Unauthorized` on writes, and storage has no per-user isolation. The server SDK cannot access client instance storage.

The [CLI page](https://developer.monday.com/apps/docs/command-line-interface-cli) clarifies that `mapps storage:remove-data` removes only key-value storage. Secure storage, Document DB and Object storage must be cleaned up by the app.

### Object storage

[Object storage](https://developer.monday.com/apps/docs/object-storage) now lists a 500 MB maximum file size and custom metadata limits of 1 KiB per key, 4 KiB per value and 8 KiB per object. Uploads silently overwrite existing files, conditional writes are not supported, and there is no local mock.

### Networking and regions

The [outbound communication page](https://developer.monday.com/apps/docs/manage-your-apps-outbound-communication) now allows up to 11 allowlist destinations, with no wildcards. With the allowlist off, traffic stays open and uses the regional static IPs. All protocols and ports are allowed to allowlisted destinations, including non-HTTP TCP such as PostgreSQL, MySQL and SQL Server.

The [multi-region page](https://developer.monday.com/apps/docs/multi-region-feature) and [`monday.get`](https://developer.monday.com/apps/docs/mondayget) docs clarify that `context.appVersion.mondayCodeHostingUrl` points to the active version's deployment, draft or live.
