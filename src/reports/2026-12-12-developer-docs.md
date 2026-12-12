---
title: "API docs now list required OAuth scopes for app, app feature and AI queries"
date: 2026-12-12
topic: developer-docs
lede: "Developer docs for several API reference pages now state the required scope: `apps:read` for reading apps and lifecycle subscriptions, `apps:write` for app, app feature and lifecycle subscription mutations, and `ai:consume` for `ask_developer_docs`."
---

The scope notes were added to the [app](https://developer.monday.com/api-reference/reference/app) page (`apps:read` for the get app query, `apps:write` for mutations) and the [app features](https://developer.monday.com/api-reference/reference/app-features) page (`apps:write` for mutations).

The [app lifecycle subscriptions](https://developer.monday.com/api-reference/reference/get-app-lifecycle-subscriptions) page now lists `apps:read` for the query and `apps:write` for the mutations. The [`ask_developer_docs`](https://developer.monday.com/api-reference/reference/ask-developer-docs) page lists `ai:consume`.

Apps that use these endpoints should check that their OAuth scopes include the listed ones.
