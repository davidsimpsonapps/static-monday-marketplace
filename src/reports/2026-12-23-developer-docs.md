---
title: "API reference now lists required OAuth scopes per query and mutation"
date: 2026-12-23
topic: developer-docs
lede: "monday.com's API reference added per-operation \"Required scope\" notes across many pages, including granular scopes such as `boards:update`, `docs:create` and `items:update`, each alongside the broader `write` scope. One scope was corrected."
---

The [account roles](https://developer.monday.com/api-reference/reference/account-roles) page now lists `users:read` as the required scope for `account_roles`, replacing `account:read`.

Granular scopes are listed for operations on [boards](https://developer.monday.com/api-reference/reference/boards), [columns](https://developer.monday.com/api-reference/reference/columns), [board views](https://developer.monday.com/api-reference/reference/board-views), [docs](https://developer.monday.com/api-reference/reference/docs), [doc blocks](https://developer.monday.com/api-reference/reference/blocks) and [articles](https://developer.monday.com/api-reference/reference/articles). Typically, create, update and delete operations accept `<resource>:create`, `<resource>:update` or `<resource>:delete`, or `<resource>:write`. Column value changes accept `boards:write` or `items:update`. The dashboards page lists `workspaces:update` or `workspaces:write` for `update_overview_hierarchy`.

Scopes were also added to reads and other operations. [App installs](https://developer.monday.com/api-reference/reference/app-installs) requires `apps:read`, and [batch extend trial period](https://developer.monday.com/api-reference/reference/batch-extend-trial-period) requires `apps:write`. [Audit event catalogue](https://developer.monday.com/api-reference/reference/audit-event-catalogue) and [audit logs](https://developer.monday.com/api-reference/reference/audit-logs) require `audit:api`. [Board history](https://developer.monday.com/api-reference/reference/board-history) queries require `boards:read`. On [assets](https://developer.monday.com/api-reference/reference/assets-1), adding a file to an update accepts `updates:update` or `updates:write`, and adding a file to a column accepts `boards:write` or `items:update`.

The [activity logs](https://developer.monday.com/api-reference/reference/activity-logs) page now points the `event_types` argument, available in API versions `2027-01` and later, to a full list of event type values.

The pages for folders, groups, items, mute board settings, notification settings, search, subitems, teams, updates, users and workspaces also changed, but the diffs were not available. They may carry similar scope notes.
