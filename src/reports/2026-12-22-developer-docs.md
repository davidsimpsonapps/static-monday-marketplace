---
title: "Availability and Resource Directory docs now list resource_management scopes"
date: 2026-12-22
topic: developer-docs
lede: "The docs for the Availability and Resource Directory APIs now state that `resource_management:read` is required for queries and `resource_management:write` for mutations. The Availability page previously said no OAuth scope was needed."
---

On the [Availability](https://developer.monday.com/api-reference/reference/availability) page, the queries for work schedules, time off schedules, resource availability, account availability defaults and user PTO now list `resource_management:read` as the required scope. Before, they listed none. The account-level permission `view_schedules` is still listed. The page also now describes account-level permissions as separate from OAuth scopes.

On the [Resource Directory](https://developer.monday.com/api-reference/reference/resource-directory) page, the get directory resources query now requires `resource_management:read`, and the mutations require `resource_management:write`. Both remain Enterprise-only.

Apps that use these APIs may need to request the matching scopes.
