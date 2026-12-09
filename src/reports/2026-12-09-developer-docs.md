---
title: "New `update_view_restriction_permittee` mutation documented for API version 2027-01"
date: 2026-12-09
topic: developer-docs
lede: "The API reference now documents the `update_view_restriction_permittee` mutation, which adds or removes a user or team on a board view rule set to specific members. It is only available in API versions `2027-01` and later."
---

The mutation is documented on the [board views page](https://developer.monday.com/api-reference/reference/board-views). It requires the `boards:read` scope and takes `board_id`, `view_id`, `rule_type` (`SEE` or `CUSTOMIZE`), `permittee_type`, `permittee_id` and `action`. It returns `changed`.

The [board views other types page](https://developer.monday.com/api-reference/reference/board-views-other-types) adds the supporting types. `UpdateViewRestrictionPermitteeResult` has a `changed` boolean, which is `false` if the rule is not set to specific members. `ViewPermitteeAction` accepts `ADD` or `REMOVE`, and `ViewPermitteeType` accepts `USER` or `TEAM`.
