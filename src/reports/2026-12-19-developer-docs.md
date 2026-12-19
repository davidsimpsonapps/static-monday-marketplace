---
title: "MCP docs reorganized around official and dynamic AI connectors"
date: 2026-12-19
topic: developer-docs
lede: "monday.com's MCP documentation now describes \"official connectors\" in place of the \"hosted MCP permission\" and adds a new guide on managing MCP access through AI connectors. Admin menu paths changed as well."
---

The new page [Manage MCP access via AI connectors](https://developer.monday.com/api-reference/docs/mcp-connectors-governance) explains how account admins control MCP clients under **Administration** > **Connections** > **AI connectors**. Admins can turn each official connector, such as Claude and ChatGPT, on or off, limit workspace access, and on Enterprise choose which roles can use each connector. They can also review dynamic connectors and approve the OAuth callback URLs each client may use. Connector events appear in the account audit log under **Administration** > **Security** > **Audit**. A separate page, [Official connectors](https://developer.monday.com/api-reference/docs/mcp-official-connectors), was also added; its content was not available.

### Wording and path changes

[Compatible MCP clients](https://developer.monday.com/api-reference/docs/compatible-mcp-clients) no longer calls listed clients "pre-approved third-party agents" enabled by the hosted MCP permission. The dynamic connectors approval path is now given as **Administration** > **Connections** > **AI connectors** > **Dynamic connectors**. [Integrate with monday MCP](https://developer.monday.com/api-reference/docs/integrate-with-monday-mcp) and [dynamic client registration](https://developer.monday.com/api-reference/docs/mcp-dynamic-client-registration) use the same terminology.

[Dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors) no longer carries the early-access warning about tokens continuing to work for up to 24 hours after approval is revoked.

### Custom OAuth apps

[Control MCP access with your own OAuth app](https://developer.monday.com/api-reference/docs/control-mcp-access-with-oauth-app) now advises starting with AI connectors and using a custom OAuth app only for controls they lack, such as app-level permission scopes like read-only access. Setup now tells admins to turn off the official connectors being replaced. The [Claude](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-claude-custom-app) and [Copilot Studio](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-copilot-studio-custom-app) custom-app guides were shortened in the same way.

The [MCP security overview](https://developer.monday.com/api-reference/docs/monday-mcp-security-overview) also changed, but details were not available.
