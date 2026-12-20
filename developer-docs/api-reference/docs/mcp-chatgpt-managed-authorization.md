---
updatedAt: 2026-12-20T08:24:47.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Set up ChatGPT managed authorization

Turn on ChatGPT auto-connect so members of your ChatGPT workspace use monday.com in ChatGPT without signing in or approving access one by one.

With ChatGPT auto-connect, an admin connects your ChatGPT workspace to monday.com once. Members of your workspace then find monday.com already connected in ChatGPT. They don't sign in to monday.com or approve access one by one.

ChatGPT confirms who each member is and signs the request with an Issuer URL that belongs to your ChatGPT workspace. monday.com trusts that Issuer URL only for the account that registered it, and finds the member in that account by email. Every tool call runs as the member, with their existing monday.com permissions.

ChatGPT auto-connect is monday.com's enterprise-managed authorization (EMA) with OpenAI as the identity source, called **OpenAI-issued identity** in ChatGPT's setup. ChatGPT calls this **Managed authorization**, and in monday.com the setting is named **ChatGPT auto-connect**. It doesn't need an identity provider or single sign-on (SSO). To use your Okta org as the identity source instead, see [enterprise managed auth with Okta](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth-okta). The monday.com app in ChatGPT uses one identity source at a time.

***

# Before you start

**In monday.com:**

* Your account is on the Enterprise plan.
* You're an account admin, or your custom role has the **Access the Security section** permission. A custom role with only **Access the Apps admin section** sees the setting read-only.
* Your email domain is claimed and verified under **Administration** > **Security** > **Domains**. monday.com connects only members whose email is on a domain your account claimed.

**In ChatGPT:**

* You're an admin of the ChatGPT workspace.
* The monday.com app is enabled for your workspace. ChatGPT asks for this before you turn on managed authorization.

**For each member who connects:**

* They're an active user in your monday.com account: they accepted their invitation and aren't deactivated.
* They're a user type that can sign in to monday.com. Viewers connect with the same read-only access they have in monday.com. Agent, API, service and portal users can't connect. Guests connect only if their email is on a domain your account claimed.
* Their ChatGPT email is the same as their monday.com email. Letter case doesn't matter, but dots and `+` tags do.
* Their email is on a domain your account claimed.

One person can do both the monday.com and the ChatGPT steps. If you're not an admin of both, keep the other admin on a call or share this guide with them.

***

# Step 1: Copy the Issuer URL from ChatGPT

1. In ChatGPT, go to **Workspace settings** > **Plugins** > **monday.com** > **Managed authorization**.

2. Under **Choose identity source**, select **OpenAI** (Connect members using their OpenAI accounts).

   <Image src="https://files.readme.io/8eab4fc20aa31078bac50058709530c9ee8f9a0c528d59f4f2cc0c7ad0533c81-docs-autoconnect-chatgpt-identity-source.png" align="center" />

3. On **Set up OpenAI-issued identity**, copy the **Issuer URL** with **Copy**. It looks like `https://auth.openai.com/issuers/...` and is unique to your ChatGPT workspace.

   <Image src="https://files.readme.io/b506821c12016d618a8e1373299c722ab2a6c6e5788c44ea0103d411754f7833-docs-autoconnect-chatgpt-openai-issued-setup.png" align="center" />

Keep this screen open in its own tab. You come back to it in Step 3.

# Step 2: Turn it on in monday.com

1. In monday.com, go to **Administration** > **Connections** > **AI connectors** > **Official connectors** and open **ChatGPT**. You can also go straight to `https://<your-account>.monday.com/admin/integrations/third-party-apps?section=official&connector=ChatGPT`.

2. Under **ChatGPT auto-connect**, click **Set up**.

   <Image src="https://files.readme.io/b5f71fbcbe33a1ac06d581289630fccb560db5e141b61d832124366484319f83-docs-autoconnect-chatgpt-page-1x.png" align="center" />

3. Copy the **Tenant ID** with the copy button. It's your monday.com account ID. You paste it in ChatGPT in Step 3.

4. Paste the Issuer URL from Step 1 into **Issuer URL**.

5. Click **Turn on**.

<Image src="https://files.readme.io/7e002e8839b74dfb9bee6927218877224e52175fc7a609fd9ca1c522d17965a9-docs-autoconnect-chatgpt-modal-1x.png" align="center" />

The setting now shows **On** and the Issuer URL you saved.

# Step 3: Test and finish in ChatGPT

1. Go back to **Set up OpenAI-issued identity** in ChatGPT.
2. Paste the Tenant ID from Step 2 into **App tenant ID (optional)**. ChatGPT marks it optional, but monday.com needs it: without it, every connection is rejected.
3. Click **Run test** and check that it passes. The test connects as you, so your own ChatGPT email must meet the [member requirements](#before-you-start). If it fails, see [Troubleshooting](#troubleshooting).
4. Finish the setup in ChatGPT.

# Step 4: Check it with a member

Ask a member of your workspace to:

1. Open ChatGPT and check that monday.com shows as connected. They aren't asked to sign in to monday.com.
2. Ask a question that doesn't change anything, for example: "Which monday.com account and user am I connected as?"
3. Check that the answer names your account and their own user.

Once that works, let your organization know.

***

# What members can do

* Each member connects as their own monday.com user, with the same permissions they have in monday.com. Auto-connect doesn't give anyone access they don't already have.
* Members who don't meet the requirements connect monday.com in ChatGPT themselves, as before.
* If an account admin turns off the ChatGPT app for your account, every ChatGPT connection stops, including managed ones.

# Change or remove access

* **Remove one member:** remove them from your ChatGPT workspace, or deactivate them in monday.com. Either way, they can't connect again, but a connection they already have keeps working until its access token expires, up to 24 hours. Before you reuse a former member's email for someone else, remove the old user from monday.com.
* **Use a different ChatGPT workspace:** turn the setting off in monday.com, then set it up again with the new workspace's Issuer URL. An account trusts one ChatGPT Issuer URL at a time. ChatGPT auto-connect and [Claude auto-connect](https://developer.monday.com/api-reference/docs/mcp-claude-auto-connect) are separate settings and can both be on.

# Turn it off

You can turn it off on either side:

* **In monday.com:** on the **ChatGPT** page under **AI connectors** > **Official connectors**, click **Edit** under **ChatGPT auto-connect**, click **Turn off**, and confirm.
* **In ChatGPT:** turn off managed authorization for the monday.com app.

Turning it off in monday.com stops new automatic connections right away and ends the connections members already have within a few minutes. Members then connect monday.com in ChatGPT themselves.

Turning it off only in ChatGPT stops new automatic connections, but connections members already have keep working until their access token expires, up to 24 hours. To end them right away, also turn it off in monday.com.

***

# Troubleshooting

## The setting isn't on the ChatGPT page

* Check that you're in **Administration** > **Connections** > **AI connectors** > **Official connectors** > **ChatGPT**, as an account admin.
* If it's still missing, contact monday.com support.

## Set up is disabled

Your custom role can open AI connectors but doesn't have the **Access the Security section** permission. Ask an account admin to turn it on, or to add that permission to your role under **Administration** > **Permissions**.

## "This isn't a ChatGPT Issuer URL. Copy it from the OpenAI-issued identity setup in ChatGPT."

The URL you pasted isn't a ChatGPT Issuer URL. Copy it again from **Set up OpenAI-issued identity** in ChatGPT (Step 1), and paste the whole URL.

## ChatGPT's test fails

Find monday.com's message in the test result:

| monday.com's message                                                                                             | What to do                                                                                                                                                                                                                                                                                                         |
| :--------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The assertion is invalid`                                                                                       | Check that the setting is **On** in monday.com, that the saved Issuer URL is the same as ChatGPT's (every character), and that **App tenant ID** in ChatGPT is your monday.com account ID from Step 2. If all three are right, run the test again in a few minutes. If it still fails, contact monday.com support. |
| `No monday user with this email is in this account`                                                              | Invite the member to your monday.com account with the same email as their ChatGPT account.                                                                                                                                                                                                                         |
| `The user's email domain is not claimed by this monday account. Claim it under Administration > Security`        | Claim and verify the member's email domain under **Administration** > **Security** > **Domains**. Claiming a domain needs the Enterprise plan.                                                                                                                                                                     |
| `Auto-connect needs a monday Enterprise account`                                                                 | ChatGPT auto-connect is available on the monday.com Enterprise plan.                                                                                                                                                                                                                                               |
| `The monday user has not accepted the invitation yet`                                                            | Ask the member to accept their monday.com invitation, then try again.                                                                                                                                                                                                                                              |
| `The monday user is deactivated`                                                                                 | Reactivate the user in monday.com.                                                                                                                                                                                                                                                                                 |
| `The monday user is not allowed to sign in`                                                                      | The user is a type that can't sign in to monday.com, such as an agent, API, service or portal user. Auto-connect works only for users who can sign in.                                                                                                                                                             |
| `This monday account is disabled`                                                                                | Contact monday.com support.                                                                                                                                                                                                                                                                                        |
| `An account admin turned this app off for the monday account. Ask them to turn it on in the Connectors settings` | Ask an account admin to turn the ChatGPT app back on for your account.                                                                                                                                                                                                                                             |
| `Couldn't check the monday user. Try again later`                                                                | A temporary problem on our side. Run the test again in a few minutes.                                                                                                                                                                                                                                              |

An `invalid_grant`, `access_denied` or `invalid_scope` error code alone doesn't tell you what's wrong. Read the message next to it. `access_denied` means the assertion is valid but monday.com won't let this member sign in. Fix it on the monday.com side as the row for that message says, then run the test again.

## A member still sees a Connect button for monday.com

* In ChatGPT, check that the member is in your workspace and that managed authorization is on for the monday.com app.
* In monday.com, check that they meet the [member requirements](#before-you-start): an active user, the same email as in ChatGPT, on a claimed domain.

If you contact support, include the member's email, the error message, and the time it happened. Don't include access tokens or assertions.

<br />

***

**Related resources:**

* [Enterprise managed auth](https://developer.monday.com/api-reference/docs/mcp-enterprise-managed-auth)
* [Managed Authorization for ChatGPT plugins (ChatGPT Help Center)](https://help.openai.com/en/articles/20001751)
* [Set up Claude auto-connect](https://developer.monday.com/api-reference/docs/mcp-claude-auto-connect)
* [Integrate with the monday MCP server](https://developer.monday.com/api-reference/docs/integrate-with-monday-mcp)
* [MCP security overview](https://developer.monday.com/api-reference/docs/monday-mcp-security-overview)
