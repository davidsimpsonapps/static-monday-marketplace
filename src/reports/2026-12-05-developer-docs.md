---
title: "Required scopes updated for knowledge base search and dependencies queries"
date: 2026-12-05
topic: developer-docs
lede: "The `articles` API reference now lists `ai:consume` instead of `docs:read` as the required scope for AI-powered knowledge base search. The dependencies reference now states that `boards:read` is required for board and item dependency queries."
---

The AI-powered knowledge base search, which returns an LLM-generated answer plus source snippets, now documents `ai:consume` as its required scope. Apps that request `docs:read` for this query should check their scopes. See the [articles reference](https://developer.monday.com/api-reference/reference/articles).

The [dependencies reference](https://developer.monday.com/api-reference/reference/dependencies) now lists `boards:read` as the required scope for both the get board dependencies and get item dependency queries.

The [API versioning](https://developer.monday.com/api-reference/docs/api-versioning) and [boards](https://developer.monday.com/api-reference/reference/boards) pages also changed, but the details were not available.
