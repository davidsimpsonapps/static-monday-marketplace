---
title: "API release notes list breaking changes to board_id and view filter types"
date: 2026-12-10
topic: developer-docs
lede: "The API release notes add breaking changes: `board_id` on two automation filter inputs becomes `ID`, and the `filter` argument of the board view mutations becomes `ItemsQueryFilterInput`. Bulk import enums and dashboard scopes also changed."
---

### Breaking changes in the release notes

The [release notes](https://developer.monday.com/api-reference/docs/release-notes) say `board_id` on `AccountTriggerStatisticsFiltersInput` and `AccountTriggersByEntityIdFiltersInput` is now `ID` (previously `Int`). Variables declared as `Int` need updating.

The `filter` argument of `create_view`, `create_view_table`, `update_view` and `update_view_table` is now `ItemsQueryFilterInput` (previously `ItemsQueryGroup`). It takes `rules`, nested `groups` and an `operator`. Each rule has `column_id`, `compare_value`, `compare_attribute`, `operator` and `is_subitem_column`.

The [board views](https://developer.monday.com/api-reference/reference/board-views) page documents the new type for version `2027-04` and later, and [board views other types](https://developer.monday.com/api-reference/reference/board-views-other-types) defines `ItemsQueryFilterInput` and `ItemsQueryRuleFilterInput`.

The release notes also list new `BulkImportState` values `QUEUED` and `CANCELLED`, and new `BulkImportFailureReason` values `HOURLY_ACCOUNT_CAPACITY_EXCEEDED`, `BOARD_QUEUE_FULL`, `TIMED_OUT`, `CANCELLED_BY_USER` and `UPLOAD_NOT_FOUND`. Clients that handle these enums exhaustively must handle the new values.

### Scope changes

The [dashboards and widgets](https://developer.monday.com/api-reference/reference/dashboards-and-widgets) page now states that `create_dashboard`, `create_widget`, `update_dashboard`, `delete_dashboard` and `delete_widget` require the `dashboards:write` scope.

The [notetaker](https://developer.monday.com/api-reference/reference/notetaker) mutations now list `meetings:write` or `users:write` as the required scope, replacing `me:write`.
