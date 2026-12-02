---
title: "Notetaker settings query and auto-join mutation added to API in version 2027-01"
date: 2026-12-02
topic: developer-docs
lede: "The API reference now documents `notetaker.settings` and the `update_notetaker_auto_join_settings` mutation, both available in versions `2027-01` and later. Board view table settings gain subitem column fields, and the Claude auto-connect guide was renamed."
---

### Notetaker

The [Notetaker reference](https://developer.monday.com/api-reference/reference/notetaker) adds `notetaker.settings`, which returns the current user's Notetaker setup: `status`, `has_access`, `reason`, `calendar_connected`, `setup_url`, `instructions` and `auto_join`. It answers even for users without access, but only when `settings` is queried on its own; other fields in the same request return a 403 for those users. It returns `null` if the feature is not enabled for the account.

The new `update_notetaker_auto_join_settings` mutation changes which meetings Notetaker joins automatically, using the `self_hosted` and `invited` arguments. Omitted arguments stay unchanged, and it returns the user's effective settings after account-level locks. It requires the `me:write` scope.

### Board views

The table view column settings in [board views other types](https://developer.monday.com/api-reference/reference/board-views-other-types) now list `floating_sub_columns_count` and `subitems_column_order`, both only available in versions `2027-01` and later.

### Claude auto-connect for MCP

The guide on enterprise-managed authorization for Claude moved to [Set up Claude auto-connect](https://developer.monday.com/api-reference/docs/mcp-claude-auto-connect), and the beta notice was removed. Organizations that sign in to Claude through Okta can now also choose the Claude-issued identity source, instead of being excluded. The [enterprise-managed auth overview](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth) and the [Okta guide](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth-okta) were updated to match, including the new Claude setup label "Auto-connect".
