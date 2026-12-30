---
title: "Deleting an availability schedule now unassigns users; DocRestoringPoint field deprecated"
date: 2026-12-30
topic: developer-docs
lede: "Deleting a work schedule in the Availability API no longer requires unassigning users first. Separately, `DocRestoringPoint` lists a deprecated `agent_attributions` field that always returns an empty array."
---

### Availability schedule deletion

The [Availability reference](https://developer.monday.com/api-reference/reference/availability) now says users and teams assigned to a deleted schedule are unassigned automatically and fall back to the account default schedule. Previously the docs said a schedule with assigned users or teams could not be deleted. The `HAS_ASSIGNED_USERS` error code has been removed from the error table. The account default schedule still cannot be deleted (`CANNOT_DELETE_DEFAULT`).

### Docs restoring points

The [Docs reference](https://developer.monday.com/api-reference/reference/docs) adds `agent_attributions` (type `[RestoringPointAgentAttribution!]`) to the `DocRestoringPoint` fields. It is marked deprecated and always returns an empty array.
