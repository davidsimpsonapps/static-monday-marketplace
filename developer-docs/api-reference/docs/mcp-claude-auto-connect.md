---
updatedAt: 2026-12-20T08:24:47.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Set up Claude auto-connect

Turn on Claude auto-connect so members of your Claude organization use monday.com in Claude without signing in or approving access one by one.

With Claude auto-connect, an admin connects your Claude organization to monday.com once. Members of your Claude organization then find monday.com already connected in Claude. They don't sign in to monday.com or approve access one by one.

Claude confirms who each member is and signs the request with an Issuer URL that belongs to your Claude organization. monday.com trusts that Issuer URL only for the account that registered it, and finds the member in that account by email. Every tool call runs as the member, with their existing monday.com permissions.

Claude auto-connect is monday.com's enterprise-managed authorization (EMA) with Claude as the identity source, called Claude-issued in Claude's setup. It doesn't need an identity provider or single sign-on (SSO). It also works for organizations that sign in to Claude through Okta: Claude selects IdP-managed by default for them, and you can choose Claude-issued instead. To use your Okta org as the identity source, see [enterprise managed auth with Okta](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth-okta). Each monday.com connector in Claude uses one identity source at a time.

***

# Before you start

**In monday.com:**

* Your account is on the Enterprise plan.
* You're an account admin, or your custom role has the **Access the Security section** permission. A custom role with only **Access the Apps admin section** sees the setting read-only.
* Your email domain is claimed and verified under **Administration** > **Security** > **Domains**. monday.com connects only members whose email is on a domain your account claimed.

**In Claude:**

* Your organization is on the Team or Enterprise plan.
* You're an Owner or Primary Owner of the organization.
* The monday.com connector (`https://mcp.monday.com/mcp`) is added under **Organization settings** > **Connectors**.

**For each member who connects:**

* They're an active user in your monday.com account: they accepted their invitation and aren't deactivated.
* They're a user type that can sign in to monday.com. Viewers connect with the same read-only access they have in monday.com. Agent, API, service and portal users can't connect. Guests connect only if their email is on a domain your account claimed.
* Their Claude email is the same as their monday.com email. Letter case doesn't matter, but dots and `+` tags do.
* Their email is on a domain your account claimed.

One person can do both the monday.com and the Claude steps. If you're not an admin of both, keep the other admin on a call or share this guide with them.

***

# Step 1: Copy the Issuer URL from Claude

1. In Claude, go to **Organization settings** > **Connectors** and select **monday.com**.
2. On the **Configuration** tab, click **Set up** next to **Auto-connect**.
3. Under **Identity source**, select **Claude-issued**.
4. Copy the **Issuer URL**. It looks like `https://identity.anthropic.com/issuers/...` and is unique to your Claude organization. Copy the whole URL.

Keep this screen open in its own tab. You come back to it in Step 3.

# Step 2: Turn it on in monday.com

1. In monday.com, go to **Administration** > **Connections** > **AI connectors** > **Official connectors** and open **Claude**. You can also go straight to `https://<your-account>.monday.com/admin/integrations/third-party-apps?section=official&connector=Claude`.

2. Under **Claude auto-connect**, click **Set up**.

   <Image src="https://files.readme.io/341b490f72a79a1ab8c1c9658520a4f1d3fbe3f42208da06d99dba6571ce2754-docs-autoconnect-claude-page-1x.png" align="center" />

3. Copy the **Tenant ID** with the copy button. It's your monday.com account ID. You paste it in Claude in Step 3.

4. Paste the Issuer URL from Step 1 into **Issuer URL**.

5. Click **Turn on**.

<Image src="https://files.readme.io/15a882df6edc7d553770a0c535945ad44ef5ac649fb35125293d4b222f2ac3ba-docs-autoconnect-claude-modal-1x.png" align="center" />

The setting now shows **On** and the Issuer URL you saved.

# Step 3: Test and enable in Claude

1. Go back to the auto-connect setup in Claude.
2. Paste the Tenant ID from Step 2 into **Tenant ID (optional)**. monday.com needs it: without it, every connection is rejected.
3. Click **Test connection** and check that every stage passes. The test connects as you, so your own Claude email must meet the [member requirements](#before-you-start). If a stage fails, see [Troubleshooting](#troubleshooting).
4. Click **Continue** to go to the **Roles** step, and choose which roles connect to monday.com automatically. All roles are selected by default.
5. If Claude shows a **Scopes** step, select all monday.com scopes or none. monday.com grants the full scope set, so a partial selection is rejected.
6. Click **Save**.

# Step 4: Check it with a member

Ask a member in one of the roles you chose to:

1. Open Claude in your organization and check that monday.com shows as connected. They aren't asked to sign in to monday.com.
2. Ask a question that doesn't change anything, for example: "Which monday.com account and user am I connected as?"
3. Check that the answer names your account and their own user.

Once that works, let your organization know.

***

# What members can do

* Each member connects as their own monday.com user, with the same permissions they have in monday.com. Auto-connect doesn't give anyone access they don't already have.
* Members who don't meet the requirements, or whose role you didn't choose in Claude, connect monday.com in Claude themselves, as before.
* If an account admin turns off the Claude app for your account, every Claude connection stops, including managed ones.

# Change or remove access

* **Change who connects automatically:** in Claude, edit **Applied roles** on the monday.com connector.
* **Remove one member:** remove them from your Claude organization, or deactivate them in monday.com. Either way, they can't connect again, but a connection they already have keeps working until its access token expires, up to 24 hours. Before you reuse a former member's email for someone else, remove the old user from monday.com.
* **Use a different Claude organization:** turn the setting off in monday.com, then set it up again with the new organization's Issuer URL. An account trusts one Issuer URL at a time.

# Turn it off

You can turn it off on either side:

* **In monday.com:** on the **Claude** page under **AI connectors** > **Official connectors**, click **Edit** under **Claude auto-connect**, click **Turn off**, and confirm.
* **In Claude:** open the monday.com connector's **Auto-connect** settings and click **Disable**.

Turning it off in monday.com stops new automatic connections right away and ends the connections members already have within a few minutes. Members then connect monday.com in Claude themselves.

Turning it off only in Claude stops new automatic connections, but connections members already have keep working until their access token expires, up to 24 hours. To end them right away, also turn it off in monday.com.

***

# Troubleshooting

## The setting isn't on the Claude page

* Check that you're in **Administration** > **Connections** > **AI connectors** > **Official connectors** > **Claude**, as an account admin.
* If it's still missing, contact monday.com support.

## Set up is disabled

Your custom role can open AI connectors but doesn't have the **Access the Security section** permission. Ask an account admin to turn it on, or to add that permission to your role under **Administration** > **Permissions**.

## "This isn't a Claude Issuer URL. Copy it from Auto-connect in Claude."

The URL you pasted isn't a Claude Issuer URL. Copy it again from **Auto-connect** in Claude (Step 1), and paste the whole URL.

## Claude's test fails

The test shows the stage that failed and what monday.com answered. Most problems show up at the token exchange stage. Find monday.com's message here:

| monday.com's message                                                                                             | What to do                                                                                                                                                                                                                                                                                                   |
| :--------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The assertion is invalid`                                                                                       | Check that the setting is **On** in monday.com, that the saved Issuer URL is the same as Claude's (every character), and that **Tenant ID** in Claude is your monday.com account ID from Step 2. If all three are right, run the test again in a few minutes. If it still fails, contact monday.com support. |
| `No monday user with this email is in this account`                                                              | Invite the member to your monday.com account with the same email as their Claude account.                                                                                                                                                                                                                    |
| `The user's email domain is not claimed by this monday account. Claim it under Administration > Security`        | Claim and verify the member's email domain under **Administration** > **Security** > **Domains**. Claiming a domain needs the Enterprise plan.                                                                                                                                                               |
| `Auto-connect needs a monday Enterprise account`                                                                 | Claude auto-connect is available on the monday.com Enterprise plan.                                                                                                                                                                                                                                          |
| `The monday user has not accepted the invitation yet`                                                            | Ask the member to accept their monday.com invitation, then try again.                                                                                                                                                                                                                                        |
| `The monday user is deactivated`                                                                                 | Reactivate the user in monday.com, or remove their role from auto-connect in Claude.                                                                                                                                                                                                                         |
| `The monday user is not allowed to sign in`                                                                      | The user is a type that can't sign in to monday.com, such as an agent, API, service or portal user. Auto-connect works only for users who can sign in.                                                                                                                                                       |
| `This monday account is disabled`                                                                                | Contact monday.com support.                                                                                                                                                                                                                                                                                  |
| `An account admin turned this app off for the monday account. Ask them to turn it on in the Connectors settings` | Ask an account admin to turn the Claude app back on for your account.                                                                                                                                                                                                                                        |
| `Enterprise managed auth grants the full monday scope set: select all monday scopes or none`                     | On the **Scopes** step in Claude, select all monday.com scopes or none.                                                                                                                                                                                                                                      |
| `Couldn't check the monday user. Try again later`                                                                | A temporary problem on our side. Run the test again in a few minutes.                                                                                                                                                                                                                                        |

An `invalid_grant`, `access_denied` or `invalid_scope` error code alone doesn't tell you what's wrong. Read the message next to it. `access_denied` means the assertion is valid but monday.com won't let this member sign in. Fix it on the monday.com side as the row for that message says, then run the test again.

## A member still sees a Connect button for monday.com

* In Claude, check that the member is in your organization and that their role is in **Applied roles** for the monday.com connector.
* In monday.com, check that they meet the [member requirements](#before-you-start): an active user, the same email as in Claude, on a claimed domain.

If you contact support, include the member's email, the error message, and the time it happened. Don't include access tokens or assertions.

<br />

***

**Related resources:**

* [Enterprise managed auth](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth)
* [Auto-connect your organization's apps to Claude (Claude Help Center)](https://support.claude.com/en/articles/15537633-auto-connect-your-organization-s-apps-to-claude)
* [Set up ChatGPT managed authorization](https://developer.monday.com/api-reference/docs/mcp-chatgpt-managed-authorization)
* [Integrate with the monday MCP server](https://developer.monday.com/api-reference/docs/integrate-with-monday-mcp)
* [MCP security overview](https://developer.monday.com/api-reference/docs/monday-mcp-security-overview)
