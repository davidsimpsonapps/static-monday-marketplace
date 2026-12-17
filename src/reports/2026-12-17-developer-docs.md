---
title: "API adds search.items cursor paging, long text rich_text field and VIBE_EXTERNAL_USER filter"
date: 2026-12-17
topic: developer-docs
lede: "The `2025-04`-era release notes now list cursor pagination for `search.items`, a `rich_text` field on `LongTextValue`, and a `VIBE_EXTERNAL_USER` value for `UserKindFilter`. Docs for Claude auto-connect also changed navigation paths."
---

### API changes

`search.items` has a new `cursor` argument, and `SearchItemResults` has a new `next_cursor` field. Send the same query and arguments with `cursor` set to the previous `next_cursor`, unchanged. `next_cursor` is `null` when no results remain. A page can hold fewer results than `limit` while `next_cursor` is not `null`, so de-duplicate by `id`.

`LongTextValue` has a new `rich_text` field. Its `format` argument takes the new `RichTextFormat` enum: `html` (default) or `markdown`. Markdown output drops underline, text alignment and line breaks inside headings. To keep formatting when writing, send `rich_text` without `text` in the column value JSON of `change_multiple_column_values`; sending both keeps `text` and clears `rich_text`. See Long text.

`UserKindFilter` has a new `VIBE_EXTERNAL_USER` value, used as `user_kind: { in: [VIBE_EXTERNAL_USER] }` on `users`.

The changes are listed in the [release notes](https://developer.monday.com/api-reference/docs/release-notes).

### MCP setup docs

The [Claude auto-connect guide](https://developer.monday.com/api-reference/docs/mcp-claude-auto-connect) now places the setting under **Administration** > **Connections** > **AI connectors** > **Official connectors** > **Claude**, instead of the Dynamic connectors Advanced tab. The [enterprise managed auth page](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth) was updated to match.
