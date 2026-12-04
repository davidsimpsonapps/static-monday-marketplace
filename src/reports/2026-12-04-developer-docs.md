---
title: "Mute board settings docs now list `boards:write` scope for the mutation"
date: 2026-12-04
topic: developer-docs
lede: "The API reference for mute board settings now states that the update mutation requires the `boards:write` scope."
---

The [mute board settings page](https://developer.monday.com/api-reference/reference/mute-board-settings) added a "Required scope" note under Mutations for the update mute board settings mutation. Apps that call it need `boards:write` in their scopes.
