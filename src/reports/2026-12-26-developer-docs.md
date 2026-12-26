---
title: "API 2027-01 adds AVERAGE rollup for numbers columns; new submit_api_feedback mutation"
date: 2026-12-26
topic: developer-docs
lede: "The multi-level boards guide documents a new `AVERAGE` rollup function for `numbers` columns in API version `2027-01`. A new `submit_api_feedback` mutation lets developers report API bugs, gaps and documentation problems from API version `2026-10`."
---

### AVERAGE rollup on multi-level boards

The [multi-level boards guide](https://developer.monday.com/api-reference/docs/working-with-multi-level-boards) now lists `AVERAGE` alongside `SUM`, `MIN`, `MAX` and `NONE` for `numbers` columns. It is available in API version `2027-01` and later. Earlier versions read a column that uses `AVERAGE` as `SUM`.

`AVERAGE` is calculated over all leaf subitems below a parent, at every level, rather than as an average of child averages. Empty leaves are ignored, zero counts as a value, and archived or deleted subitems are excluded. If there are no leaves or all are empty, the result is empty. The guide also adds a `create_column` example with an `AVERAGE` rollup, and lists `AVERAGE` among the values the `function` field can return.

### New API feedback mutation

The new [API Feedback](https://developer.monday.com/api-reference/reference/api-feedback) reference page documents `submit_api_feedback`, available in API versions `2026-10` and later. It takes a `SubmitApiFeedbackInput` and returns `success` and `feedback_id`. The page asks developers not to include personally identifiable information in reports.
