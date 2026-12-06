---
title: "API versions 2024-10 and 2025-01 removed from docs; new `update_view_restriction_type` mutation"
date: 2026-12-06
topic: developer-docs
lede: "The API versioning page no longer lists `2024-10` and `2025-01` and adds `2027-04`. The board views reference documents a new `update_view_restriction_type` mutation, available in API version `2027-01` and later."
---

### API versioning

The [API versioning page](https://developer.monday.com/api-reference/docs/api-versioning) dropped the rows for `2024-10` and `2025-01`. It added a row for `2027-04`: release candidate October 26th, 2026, current April 1st, 2027, maintenance July 1st, 2027. The version type value in the terminology table is now written `release_candidate` instead of `release-candidate`.

### Board views

The [board views reference](https://developer.monday.com/api-reference/reference/board-views) adds `update_view_restriction_type`, which sets who can see or customize a board view. It requires the `boards:read` scope and is only available in API versions `2027-01` and later.

The mutation takes `board_id` and `view_id`, plus `rule_type` (`SEE` or `CUSTOMIZE`) and `restriction_type` (`EVERYONE`, `ONLY_ME` or `SPECIFIC_MEMBERS`). It returns a `changed` field, which is `false` if the restriction already had the requested value.
