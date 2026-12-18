---
updatedAt: 2026-12-17T10:36:14.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Manage MCP access via AI connectors

Control which official and dynamic MCP connectors people in your monday.com account can use, and review connector events in the audit log.

AI assistants, agents, and other MCP clients use the monday MCP server to work with monday.com data on behalf of an authenticated user. Account admins can control which connectors people use. The user's monday.com permissions still govern which data they can access and what they can do with it.

# Connector types

| Connector type                                     | Account controls                                                                                                                                                                                                                                                                                                                   |
| :------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Official connectors](https://developer.monday.com/api-reference/docs/mcp-official-connectors) | Connectors verified by monday.com, such as Claude and ChatGPT. Admins can turn each connector on or off for the account, [limit workspace access](https://developer.monday.com/api-reference/docs/mcp-official-connectors#limit-workspace-access) with a setting that most official connectors share during beta, and choose which roles can use each connector on Enterprise. |
| [Dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors)   | Additional MCP clients, including clients you develop. Admins can review connections and approve the exact OAuth callback URLs each client is allowed to use.                                                                                                                                                                      |

Go to **Administration** > **Connections** > **AI connectors** and select **Official connectors** or **Dynamic connectors**.

To connect a client for yourself or your organization, see [authentication with an API token](https://developer.monday.com/api-reference/docs/mcp-api-token) and [access through your own OAuth app](https://developer.monday.com/api-reference/docs/control-mcp-access-with-oauth-app).

# Account audit log

Open **Administration** > **Security** > **Audit** to review connector events.

| Area                    | Events                                                                                                                                  |
| :---------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **Authorization**       | A user authorizes an official, dynamic, or locally hosted connector, or an OAuth app.                                                   |
| **Official connectors** | An official connector is turned on or off for the account.                                                                              |
| **Workspace access**    | An admin changes which workspaces a connector can reach.                                                                                |
| **Dynamic connectors**  | A user requests approval. An admin approves, rejects, revokes, restores, or reopens a connection, or approves additional callback URLs. |
| **Account settings**    | An admin changes automatic approval or local connector access, or registers or removes an authentication issuer for auto-connect.       |

The log records successful authorizations and changes that took effect.

***

**Related resources:**

* [Official connectors](https://developer.monday.com/api-reference/docs/mcp-official-connectors)
* [Dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors)
* [Enterprise managed auth](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth)
* [Compatible MCP clients](https://developer.monday.com/api-reference/docs/compatible-mcp-clients)
* [MCP security overview](https://developer.monday.com/api-reference/docs/monday-mcp-security-overview)
* [Authenticate with an API token](https://developer.monday.com/api-reference/docs/mcp-api-token)
* [Control MCP access with your own OAuth app](https://developer.monday.com/api-reference/docs/control-mcp-access-with-oauth-app)
