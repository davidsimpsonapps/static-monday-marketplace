---
updatedAt: 2026-12-17T10:36:14.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Control MCP access with your own OAuth app

Use your own OAuth app when you need MCP access controls beyond AI connectors, such as app-level permission scopes or private client development

<Callout icon="📘" theme="info">
  **Start with AI connectors.** [Manage MCP access via AI connectors](https://developer.monday.com/api-reference/docs/mcp-connectors-governance) to turn individual [official connectors](https://developer.monday.com/api-reference/docs/mcp-official-connectors) on or off, choose allowed roles on Enterprise, limit workspace access where supported, review [dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors), and track events in the account audit log. Use a custom OAuth app only if you need controls that AI connectors don't provide.
</Callout>

When you need capabilities beyond what **AI connectors** provide — for example, capping MCP actions with app-level [permission scopes](https://developer.monday.com/apps/docs/oauth#set-up-permission-scopes) (such as read-only access) or distributing credentials only to specific individuals — you can connect through your own OAuth app instead of the built-in connectors. You get the same MCP functionality, governed by your own app credentials and scopes.

This is also the right path while you're **developing** a user-facing MCP integration or distributing it privately inside your organization. To let other monday.com accounts connect your client, use [dynamic client registration](https://developer.monday.com/api-reference/docs/mcp-dynamic-client-registration). The customer's admin approves the additional connection and its redirect URIs through [dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors).

This guide walks you through the setup. For client-specific walkthroughs, see:

* [Integrating monday MCP with Claude using a Custom App](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-claude-custom-app)
* [Integrating monday MCP with Copilot Studio using a Custom App](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-copilot-studio-custom-app)

The same credentials work with other MCP clients that support custom OAuth connectors.

# How it works

Instead of relying on monday.com's built-in connectors, you:

1. Register your own OAuth app in the monday.com developer platform and get a Client ID and Client Secret
2. Turn on **New OAuth flow** under **Build → OAuth & Permissions** — required to connect to MCP with a custom app
3. Turn off the official connectors you want to replace under **Administration** > **Connections** > **AI connectors** > **Official connectors**
4. Give the app's credentials only to your approved users, who add monday.com as a custom connector in their AI agent, pointing at the same MCP endpoint

Your app now controls the connection — not the built-in connector.

# When to use a custom OAuth app

[Manage MCP access via AI connectors](https://developer.monday.com/api-reference/docs/mcp-connectors-governance) when you want to allow or block specific AI tools, restrict access by role (Enterprise), limit workspace reach, approve dynamic connectors, or review connector activity in the account audit log.

Resort to your own OAuth app when you need something AI connectors don't provide:

* **Cap actions with OAuth scopes.** Set the OAuth permission scopes on your app — for example `boards:read` only, or no write access. Those scopes limit what the MCP connection can do, even if the authenticated user has broader permissions in monday.com.
* **Gate access to specific individuals.** Only users you've given your Client ID and Client Secret to can authorize the connection, independent of account roles.
* **Rotate or revoke credentials independently.** Remove a single user's access, or rotate your Client Secret to cut off everyone using that app at once — without affecting your other integrations.
* **Build or test a private MCP client.** Develop an internal or unreleased MCP client before distributing it more broadly via [dynamic client registration](https://developer.monday.com/api-reference/docs/mcp-dynamic-client-registration).

<Callout icon="💡" theme="info">
  **Tradeoff:** Setup takes extra steps per user compared to built-in connectors, and you're responsible for storing and rotating your Client Secret securely.
</Callout>

***

# Setup steps

## Step 1: Create your OAuth app in monday.com

The monday MCP server uses the standard **OAuth 2.0 Authorization Code Grant**, with monday.com as the identity provider — the same flow used by all third-party integrations with the platform API.

### Create your app

1. Log in to your monday.com account. Click your profile picture in the top-right corner and select **Developers** to open the Developer Center
2. Click **+ Create app** in the top-right corner
3. Enter an **App Name** and **App Slug**, then click **Create app**

### Configure OAuth settings

1. In the left sidebar under **Build**, click **OAuth & Permissions**
2. Open **New OAuth flow** and switch the toggle **on**. You must turn this on to connect to MCP with a custom app — while the toggle is off, the app cannot authenticate to the MCP server
3. On the **Scopes** tab, select only the [permission scopes](https://developer.monday.com/apps/docs/oauth#set-up-permission-scopes) your integration needs — these scopes cap what the MCP connection can do, even when the user has broader permissions in monday.com (add all during testing)
4. Switch to the **Redirect URLs** tab and add your callback URL — the URL where monday.com sends authorization codes — then click **Save**

<Callout icon="🚧" theme="warn">
  **New OAuth flow must be on.** Find it on your app under **Build → OAuth & Permissions → New OAuth flow**. Switch the toggle on before you connect. A custom app cannot connect to MCP while this toggle is off.
</Callout>

### Retrieve your credentials

1. Go to **General Settings** in the left sidebar of your app
2. Scroll down to the **App Credentials** section and copy your **Client ID** and **Client Secret**

<Callout icon="❗️" theme="error">
  ### NOTE

  Your client secret is a _secret_. Never share it or add it to source code others can access. You can regenerate it from the app's settings if it's ever compromised.
</Callout>

## Step 2: Turn off built-in connectors you want to replace

Open **Administration** > **Connections** > **AI connectors** > **Official connectors**. [Turn off each official connector](https://developer.monday.com/api-reference/docs/mcp-official-connectors#turn-a-connector-on-or-off) you want to replace with your custom app. This blocks new connections through that official connector. Some existing sessions can continue until token refresh or expiry.

To restrict other connection paths, turn off any other official connectors your users should stop using. Under [Dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors), review approved connections and turn off automatic approval or locally hosted connectors as needed.

## Step 3: Add a custom connector to your agent

Point your AI agent at the monday MCP server using your OAuth app credentials — not the built-in connector.

You can do this in either of two ways:

* **Configure it yourself** — If you're building or hosting your own MCP client, pass the MCP server URL plus your Client ID and Client Secret into your client's OAuth configuration. See [Authorization flow (custom MCP clients)](#authorization-flow-custom-mcp-clients) for how the token handshake works.
* **Use a product that supports custom MCP connectors** — Tools like Claude, ChatGPT, Copilot, Cursor, and other [compatible MCP clients](https://developer.monday.com/api-reference/docs/compatible-mcp-clients) typically let you add a new MCP connector and supply OAuth credentials. Look for settings such as **Connectors**, **Custom connector**, or **Add MCP server**, then enter:
  * **MCP server URL:** `https://mcp.monday.com/mcp`
  * **OAuth Client ID** and **OAuth Client Secret** from Step 1

<Callout icon="⚠️" theme="warn">
  Only share the URL, Client ID, and Client Secret with users you want to authorize.
</Callout>

### Example: Claude

For screenshots and step-by-step Claude UI instructions, see [Integrating monday MCP with Claude using a Custom App](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-claude-custom-app).

### Example: Copilot Studio

For Copilot Studio MCP tool setup (OAuth URLs, redirect URI, naming rules), see [Integrating monday MCP with Copilot Studio using a Custom App](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-copilot-studio-custom-app).

## Step 4: Verify

Have one user complete the OAuth flow and confirm the connection appears under your app (not a built-in connector) in the monday.com developer platform.

***

# Authorization flow (custom MCP clients)

If you're building your own MCP client (rather than using a product's custom connector UI), the authorization flow follows the standard monday.com [OAuth flow](https://developer.monday.com/apps/docs/oauth):

1. Your MCP client redirects the user to `https://auth.monday.com/oauth2/authorize` with your client ID
2. The user approves the requested permission scopes
3. Your client exchanges the authorization code for an access token
4. Include the access token in the `Authorization` header of your MCP requests:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

All MCP tool calls execute in the context of the authenticated user, limited by both that user's platform permissions and the scopes enabled on your OAuth app. The MCP token can't exceed either boundary — it doesn't grant permissions the user lacks, and it can't use permissions the app didn't request.

***

# Which approach should you use?

| Approach                                                         | Best when                                                                                                                                                                                                                                                                                                                        |
| :--------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[AI connectors](https://developer.monday.com/api-reference/docs/mcp-connectors-governance) (recommended)** | You want built-in admin governance without managing OAuth secrets — turning [official connectors](https://developer.monday.com/api-reference/docs/mcp-official-connectors) on or off, controlling allowed roles (Enterprise), limiting workspace access, reviewing [dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors), and reviewing connector events in the account audit log |
| **Custom OAuth app**                                             | You need controls AI connectors don't provide — capping MCP actions with app-level OAuth permission scopes (such as read-only), gating access to specific individuals via credentials, rotating/revoking a dedicated Client Secret, or developing a private MCP client                                                           |

You can use both across your organization — for example, AI connectors for standard access and a custom app when you need a read-only scope cap.

***

**Related resources:**

* [Manage MCP access via AI connectors](https://developer.monday.com/api-reference/docs/mcp-connectors-governance)
* [Official connectors](https://developer.monday.com/api-reference/docs/mcp-official-connectors)
* [Dynamic connectors](https://developer.monday.com/api-reference/docs/mcp-dynamic-connectors)
* [Integrating monday MCP with Claude using a Custom App](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-claude-custom-app)
* [Integrating monday MCP with Copilot Studio using a Custom App](https://developer.monday.com/api-reference/docs/integrating-monday-mcp-with-copilot-studio-custom-app)
* [Integrate with the monday MCP server](https://developer.monday.com/api-reference/docs/integrate-with-monday-mcp)
* [Authenticate with an API token](https://developer.monday.com/api-reference/docs/mcp-api-token)
* [Make your integration publicly available (DCR)](https://developer.monday.com/api-reference/docs/mcp-dynamic-client-registration)
* [Compatible MCP clients](https://developer.monday.com/api-reference/docs/compatible-mcp-clients)
* [MCP security overview](https://developer.monday.com/api-reference/docs/monday-mcp-security-overview)
* [OAuth documentation](https://developer.monday.com/apps/docs/oauth)
