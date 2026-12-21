---
title: "monday MCP docs add ChatGPT managed authorization with OpenAI-issued identity"
date: 2026-12-21
topic: developer-docs
lede: "monday.com added a guide for ChatGPT auto-connect, a third identity source for enterprise managed authorization (EMA) on the hosted MCP server. It needs no identity provider or SSO and is available on the Enterprise plan."
---

The new page, [Set up ChatGPT managed authorization](https://developer.monday.com/api-reference/docs/mcp-chatgpt-managed-authorization), describes how a ChatGPT workspace admin copies an Issuer URL from ChatGPT and registers it in monday.com under **Administration** > **Connections** > **AI connectors** > **Official connectors**. Members of the workspace then find monday.com already connected in ChatGPT and don't sign in or approve access individually. Every tool call runs with the member's existing monday.com permissions.

Requirements include an Enterprise plan, an account admin or a custom role with the **Access the Security section** permission, and a claimed and verified email domain. Members' ChatGPT and monday.com emails must match; letter case is ignored, but dots and `+` tags count. Agent, API, service and portal users can't connect.

The [enterprise managed auth overview](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth) now lists three identity sources: Claude-issued, OpenAI-issued and Okta. The monday.com app in ChatGPT uses one identity source at a time. The [Okta guide](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth-okta) now links OpenAI's help article on setting up managed authorization with Okta in ChatGPT, and the [Claude auto-connect guide](https://developer.monday.com/api-reference/docs/mcp-claude-auto-connect) links to the new page.
