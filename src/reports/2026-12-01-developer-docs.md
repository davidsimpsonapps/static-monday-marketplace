---
title: "Validations API docs add required scopes, enforced from API version 2027-04"
date: 2026-12-01
topic: developer-docs
lede: "The `validations` reference now lists required OAuth scopes: `boards:read` for queries and `boards:write` for mutations. Enforcement starts with API version `2027-04`; earlier versions are not affected."
---

The change is documented on the [validations reference page](https://developer.monday.com/api-reference/reference/validations). The `boards:read` scope applies to getting validations, and `boards:write` applies to every mutation on the page.

Apps that call these operations should make sure their scopes include these before moving to `2027-04`.
