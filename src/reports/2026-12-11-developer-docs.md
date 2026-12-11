---
title: "Boards and Notetaker docs clarify `member` role and point agents to MCP tool"
date: 2026-12-11
topic: developer-docs
lede: "The boards reference now says the `member` role is available from API version 2026-10 and is not valid as a board's default role. The Notetaker reference now directs agents to the `update_notetaker_settings` MCP tool for auto-join changes."
---

### Boards

The [boards reference](https://developer.monday.com/api-reference/reference/boards) now marks `member` as available from API version 2026-10. The role can only be set for agent users, so it is not valid as a board's default role, and the docs add that `assigned_contributor` is not yet supported. The same version note now appears on the role arguments for teams and users.

### Notetaker

The [Notetaker reference](https://developer.monday.com/api-reference/reference/notetaker) now says agents should change auto-join with the `update_notetaker_settings` MCP tool instead of the `update_notetaker_auto_join_settings` mutation. The `settings` query description carries the same pointer. Both remain documented as only available in versions `2027-01` and later.
