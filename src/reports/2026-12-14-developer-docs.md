---
title: "MCP Claude auto-connect guide adds `access_denied` error explanation"
date: 2026-12-14
topic: developer-docs
lede: "The troubleshooting section of the Claude auto-connect guide for monday.com MCP now covers the `access_denied` error code alongside `invalid_grant` and `invalid_scope`."
---

According to the updated [guide](https://developer.monday.com/api-reference/docs/mcp-claude-auto-connect), `access_denied` means the assertion is valid but monday.com won't let this member sign in. The code alone doesn't identify the cause, so the message shown next to it should be read.

The fix is made on the monday.com side, as described in the table row for that message. After that, run the connection test again.
