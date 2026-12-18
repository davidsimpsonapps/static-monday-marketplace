---
updatedAt: 2026-12-17T10:36:14.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Official connectors

Manage monday.com-verified MCP connectors, including account access, allowed roles, workspace access, enterprise auto-connect, and instanced connectors.

Official connectors are verified by monday.com. Users with access can connect from their client through its standard sign-in flow.

<Image src="https://files.readme.io/532e62925185cef6106044bc44e5b01673d32429893404d57597165cb9699f7f-mcp-official-connectors-list.png" alt="Official connectors table with Roles, Workspaces, and Status columns. The connectors shown, including Claude, are set to Allowed." align="center" />

# Turn a connector on or off

1. Open **Administration** > **Connections** > **AI connectors** > **Official connectors**.
2. Use the switch next to the connector. When turning it off, confirm with **Turn off**.

Turning off a connector blocks new connections for every role and starts disconnecting existing ones. Some existing OAuth sessions can continue until their next token refresh or until their access token expires. If you turn the connector back on, users whose sessions ended need to reconnect.

# Choose which roles can use a connector

<Callout icon="📘" theme="info">
  Editing a connector's allowed roles requires the **Enterprise plan**.
</Callout>

**AI Connectors**, under **Administration** > **AI governance** > **AI permissions**, is the parent permission for every official connector's role permission. A role must have access under both the parent and the connector's own settings. If **AI Connectors** blocks a role, that role is blocked for every official connector. If the parent allows the role, a connector's settings can restrict it further.

Open the connector under **Official connectors**. Under **Who can use it**, select **Edit** next to **Roles**, choose the allowed roles, and save. Role changes apply to existing OAuth connections at the next token refresh, which can take up to 24 hours.

For example, if **AI Connectors** allows the Member role, you can still block members from using ChatGPT. If the parent blocks the Member role, you must allow it there before you can allow members to use ChatGPT.

# Limit workspace access

<Callout icon="🚧" theme="warn">
  **Most official connectors share this setting during beta.** Saving a change updates all connectors that use the shared setting. Microsoft 365 Copilot and Microsoft Copilot Studio each have their own workspace setting.
</Callout>

1. Open a connector and select **Edit** next to **Workspaces**.
2. Choose **All workspaces** to include current and future workspaces, or **Specific workspaces** and select the workspaces to allow.
3. Select **Save**.

The connector can only access workspaces that both this setting and the user's own permissions allow.

<Image src="https://files.readme.io/aedd3ec2756fc8427967118c0fdf07551201edafe5027a2caafc9ac7905b86e4-mcp-official-connector-claude-settings.png" alt="Claude connector settings showing the Roles and Workspaces rows, the Workspaces Edit button, and the Claude auto-connect section." align="center" />

# Enterprise auto-connect

You can configure [enterprise managed auth](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth) from the settings screen for any connector that supports it.

# Instanced official connectors

Some official connectors, such as Glean, give each organization its own address. Each address identifies a separate instance, also called a tenant. Open the connector under **Official connectors** to choose which instances can connect and review their requests. A pending request count appears next to the connector when requests need review.

<Image src="https://files.readme.io/a0611d901fec167b0576fa57eadca59fd05f33330d4ca0d619def7d8e69542d8-mcp-official-connectors-glean-pending.png" alt="The Official connectors tab shows a pending request count of two next to Glean." align="center" />

## Choose which instances can connect

* **Allow any instance.** By default, users with access to the connector can connect to a new instance without admin approval. The instance appears in the list after it connects, marked **No admin review**. You can revoke it from the list.
* **Allow only approved instances.** New instances require admin approval before users can connect. Instances that are already active stay connected, including any that connected without review. In the **Tenants** table, check for rows marked **No admin review** and revoke any instances you want to block.

monday.com verifies the connector. Check who operates the instance before allowing it to access your account's data. Rejected and revoked instances stay blocked when you switch to allowing any instance. Turning off the connector blocks new connections from all its instances. For what happens to existing sessions, see [Turn a connector on or off](#turn-a-connector-on-or-off).

## Review and manage instances

In the connector's settings, pending requests appear first in the **Tenants** table. Check the full address and callback URLs before choosing **Approve** or **Reject**.

Use the actions menu to revoke an active instance, restore a revoked instance, reopen a rejected request for review, or approve new callback URLs.

<Image src="https://files.readme.io/d364ea73ddb9fe2ce65249fa295615bb4f92684dd4510004bf7b990fff0cb17f-mcp-official-connector-glean-tenants.png" alt="Glean settings with Only approved tenants selected and a Tenants table showing pending requests, statuses, and approval actions." align="center" />

***

**Related resources:**

* [Manage MCP access via AI connectors](https://developer.monday.com/api-reference/docs/mcp-connectors-governance)
* [Account audit log](https://developer.monday.com/api-reference/docs/mcp-connectors-governance#account-audit-log)
* [Dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors)
* [Compatible MCP clients](https://developer.monday.com/api-reference/docs/compatible-mcp-clients)
* [Enterprise managed auth](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth)
