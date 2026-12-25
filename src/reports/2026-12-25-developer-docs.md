---
title: "Docs clarify which API calls count toward the daily limit, including MCP, agents and A2A"
date: 2026-12-25
topic: developer-docs
lede: "monday.com's rate limit docs now have a section on what counts toward the daily call limit. Calls through the Platform MCP, external agents and A2A count; marketplace apps, Vibe apps and monday.com-built apps do not."
---

The new "What counts toward the daily limit" section on the rate limits page says calls made through personal tokens, private apps and public apps count, except calls from marketplace apps, Vibe apps and apps developed by monday.com. It also says other flows use the limit, including hosted Platform MCP tool calls, external agent requests and Platform Agent calls over A2A. monday.com notes it may count additional flows as the platform evolves.

The same point was added or linked on several pages: [API analytics](https://developer.monday.com/api-reference/docs/api-analytics), [Build an external agent](https://developer.monday.com/api-reference/docs/build-an-external-agent), [Connect to the Platform Agent over A2A](https://developer.monday.com/api-reference/docs/connect-to-the-platform-agent-over-a2a), [Integrate with monday MCP](https://developer.monday.com/api-reference/docs/integrate-with-monday-mcp), [monday.com MCP](https://developer.monday.com/api-reference/docs/mondaycom-mcp) and the [Platform API reference](https://developer.monday.com/api-reference/reference/platform-api).

In addition, the table on [Build on monday with AI](https://developer.monday.com/api-reference/docs/build-on-monday-with-ai) now lists the daily calls limit for the first plan column as 200 instead of 1,000. The column header is not visible in the available diff. That page also fixes links to the column types reference and monday code hosting docs.
