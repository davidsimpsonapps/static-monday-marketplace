---
title: "API docs add conditional formatting and subitems sort fields for board views, plus required scopes"
date: 2026-12-31
topic: developer-docs
lede: "The `2027-04` API version adds `conditional_formatting_settings` and `subitems_sort` fields to board views. Several reference pages also now state the required OAuth scope for queries and mutations."
---

### Board views in 2027-04

The [board views reference](https://developer.monday.com/api-reference/reference/board-views) lists two new view fields, both available only in API version `2027-04` and later. `conditional_formatting_settings` returns `[BoardViewConditionalFormattingCondition!]`, the rules that highlight rows or cells based on column values. `subitems_sort` returns `[BoardViewOrderBy!]`, the sort order applied to a view's subitems.

The [other types page](https://developer.monday.com/api-reference/reference/board-views-other-types) adds the supporting types, including `BoardViewConditionalFormattingCondition` (with `formatting`, `id`, `rules` and `target` fields) and `BoardViewConditionalFormattingRuleBucket`.

### Required scopes now documented

The following pages now state the required scope:

The [aggregate](https://developer.monday.com/api-reference/reference/aggregate) query requires `boards:read`. The [items page](https://developer.monday.com/api-reference/reference/items-page) root query for `2027-01` and later requires `boards:read`. The [form](https://developer.monday.com/api-reference/reference/form) query requires `forms:read` and its mutations require `forms:write`.

[Objects](https://developer.monday.com/api-reference/reference/objects) and [object relations](https://developer.monday.com/api-reference/reference/object-relations) require `objects:read` for queries and `objects:write` for mutations. [Sequences](https://developer.monday.com/api-reference/reference/sequences) require `crm:read` for `allowed_sequences_to_enroll` and `crm:write` for mutations.

The `job_status` query in the [ingest items reference](https://developer.monday.com/api-reference/reference/ingest-items-api-reference) now accepts `boards:read` or `boards:write`; previously only `boards:read` was listed.
