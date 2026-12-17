---
updatedAt: 2026-12-16T15:45:41.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/apps/llms.txt
---

# Feature-level lifecycle event subscriptions

Feature-level lifecycle event subscriptions let app developers receive webhook notifications when users interact with specific app features (e.g., when a board view is duplicated, an object is created, or a column extension is deleted).

This capability extends monday.com's lifecycle events beyond the app level, giving you fine-grained control over which feature-level events your app listens to and how each event is handled.

# Overview

With feature-level lifecycle event subscriptions, you can subscribe to lifecycle events per app feature, rather than handling all events at the app level through a single webhook.

You can:

* Subscribe only to the feature-level events you care about
* Route different events to different webhooks endpoints
* Choose synchronous or asynchronous handling per event
* Manage subscriptions using clear feature identifiers

This enables you to design your backend around the behavior of individual features instead of funneling all lifecycle events through a single endpoint.

For example, you might route board view duplication events to one service while handling column extension deletions in another, depending on your app’s architecture.

# Supported event types

Feature-level lifecycle events are supported across several app feature types. Each event type is associated with a specific app feature type and must match the feature you're subscribing to.

## Board view events

| Event Type                      | Description                |
| :------------------------------ | :------------------------- |
| `AppFeatureBoardView:delete`    | A board view is deleted    |
| `AppFeatureBoardView:duplicate` | A board view is duplicated |
| `AppFeatureBoardView:restore`   | A board view is restored   |

## Column extension events

| Event Type                                 | Description                      |
| :----------------------------------------- | :------------------------------- |
| `AppFeatureBoardColumnExtension:delete`    | A column extension is deleted    |
| `AppFeatureBoardColumnExtension:duplicate` | A column extension is duplicated |
| `AppFeatureBoardColumnExtension:export`    | A column extension is exported   |

## Custom column events

| Event Type                | Description                |
| :------------------------ | :------------------------- |
| `AppFeatureColumn:create` | A custom column is created |
| `AppFeatureColumn:delete` | A custom column is deleted |

## Custom object events

| Event Type                           | Description                                                 |
| :----------------------------------- | :---------------------------------------------------------- |
| `AppFeatureObject:archive`           | A custom object is archived                                 |
| `AppFeatureObject:create`            | A custom object is created                                  |
| `AppFeatureObject:delete`            | A custom object is deleted                                  |
| `AppFeatureObject:duplicate`         | A custom object is duplicated                               |
| `AppFeatureObject:import`            | A custom object is imported                                 |
| `AppFeatureObject:publish`           | A custom object is published                                |
| `AppFeatureObject:restore`           | A custom object is restored from the archive or recycle bin |
| `AppFeatureObject:unpublish`         | A custom object is unpublished                              |
| `AppFeatureObject:update_attributes` | A custom object's attributes are updated                    |

<Callout icon="💡" theme="default">
  Event types must match the app feature type. For example, you can't subscribe to `AppFeatureObject:*` events on a board view app feature.
</Callout>

<Callout icon="📘">
  Some events include an `event_action_origin` field that provides extra context about why the event occurred. For example, `AppFeatureBoardColumnExtension:duplicate` uses this field to indicate whether the event was triggered by duplicating a column or duplicating a board.
</Callout>

# Manage feature-level subscriptions

Feature-level lifecycle subscriptions are fully self-serve and managed through a dedicated [GraphQL API](https://developer.monday.com/api-reference/reference/get-app-lifecycle-subscriptions). Subscriptions are configured per app feature and per event type, allowing you to control:

* Which feature-level events your app listens to
* Where each event is delivered
* Whether each event is handled synchronously or asynchronously

This allows you to route different feature interactions to different services and choose the most appropriate handling mode for each event.

# Event flow

Once a feature-level lifecycle subscription is configured via the API, the following flow occurs whenever a subscribed event is triggered.

```mermaid
sequenceDiagram
    participant MondayPlatform as monday platform
    participant MondayAppsService as monday app service
    participant YourApp as Your app

    MondayPlatform->>MondayAppsService: Lifecycle event triggered
    MondayAppsService->>MondayAppsService: Look up subscription
    MondayAppsService->>YourApp: POST to webhook URL

    alt Sync Mode (is_sync: true)
        YourApp-->>MondayAppsService: HTTP 200 (success) or 4XX (failure)
        MondayAppsService->>MondayPlatform: Notify result
        Note over MondayPlatform: Update UI
    else Async Mode (is_sync: false)
        YourApp-->>MondayAppsService: HTTP 202 (acknowledged)
        Note over YourApp: Process event...
        YourApp->>MondayAppsService: POST to back_to_url with result
        MondayAppsService->>MondayPlatform: Notify result
        Note over MondayPlatform: Update UI
    end
```

## Webhook security

All feature-level lifecycle webhook requests are authenticated using a JWT signed with your app’s signing secret.

Your server **must** [verify the JWT](https://developer.monday.com/apps/docs/authorization-header#verifying-the-jwt) in each request to confirm it was sent by monday.com. Receiving a payload without verifying the signature doesn't guarantee that the request is authentic.

## Webhook request

When a subscribed feature-level event is triggered, monday.com sends a POST request to the configured webhook URL.

<Tabs>
  <Tab title="Headers">
    <ul>
      <li><strong>Authorization:</strong> Raw JWT (HS256) signed with your app's signing secret, valid for 10 minutes. Decodes to <code>dat</code> containing <code>account_id</code>, <code>user_id</code>, and (for HTTPS endpoints) a <code>short_lived_token</code>.</li>
      <li><strong>Content-Type:</strong> <code>application/json</code></li>
    </ul>
  </Tab>

  <Tab title="Request Body">
    ```json
    {
      "type": "AppFeatureObject:create",
      "data": {
        "payload": {
          "object_id": 123456789,
          "object_name": "My Object",
          "workspace_id": 987654
        },
        "back_to_url": "https://apps-ms.monday.com/webhook?token=eyJhbGciOiJIUzI1NiJ9...&region=use1",
        "app_id": 10000123,
        "app_feature_reference_id": 10000456,
        "app_feature_id": 10000789,
        "user_id": 67890,
        "account_id": 12345,
        "timestamp": "2026-01-15T10:30:00.000Z"
      }
    }
    ```
  </Tab>
</Tabs>

### Request body fields

Every feature-level lifecycle webhook uses the following envelope structure:

| Field                           | Type   | Description                                                                                                                    |
| :------------------------------ | :----- | :----------------------------------------------------------------------------------------------------------------------------- |
| `type`                          | string | The lifecycle event type (for example, `AppFeatureObject:create`)                                                              |
| `data`                          | object | Wrapper object containing event metadata and the event-specific payload                                                        |
| `data.payload`                  | object | Event-specific payload fields. See [Event payloads](#event-payloads) for the schema of each event type                         |
| `data.back_to_url`              | string | Callback URL with signed `token` and `region` query parameters for reporting asynchronous results. Ignored in synchronous mode |
| `data.app_id`                   | number | Your app's ID                                                                                                                  |
| `data.app_feature_reference_id` | number | Stable reference ID of the app feature across app versions (optional)                                                          |
| `data.app_feature_id`           | number | Version-specific ID of the app feature (optional)                                                                              |
| `data.user_id`                  | number | ID of the user who triggered the event                                                                                         |
| `data.account_id`               | number | ID of the monday.com account where the event occurred                                                                          |
| `data.timestamp`                | string | ISO 8601 UTC timestamp indicating when the event was created                                                                   |

### Verifying the webhook request

To ensure the request was sent by monday.com:

1. Retrieve the JWT from the `Authorization` header.
2. Verify the JWT signature using your app's signing secret.
3. Reject the request if verification fails.

Read more about the `Authorization` header [here](https://developer.monday.com/apps/docs/authorization-header).

## Synchronous vs asynchronous mode

Each feature-level lifecycle event can be handled independently, either synchronously or asynchronously.

<Tabs>
  <Tab title="Asynchronous Mode">
    <ul>
      <li>Respond with <strong>HTTP 202</strong> to acknowledge receipt and process the event in the background</li>
      <li>Send a <code>POST</code> request to the exact <code>data.back_to_url</code> URL (preserving all query parameters) within <strong>5 minutes</strong> to report the outcome. Authentication is embedded in the <code>token</code> query parameter - no extra <code>Authorization</code> header is required</li>
      <li>Alternatively, respond directly with <strong>HTTP 200</strong> to complete the event immediately without calling <code>back_to_url</code></li>
    </ul>

    <p><strong>Async Callback Example</strong></p>

    ```bash
    curl -X POST "{back_to_url}" \
      -H "Content-Type: application/json" \
      -d '{"success": true, "responseData": {"status": "completed"}}'
    ```

    <p><strong>Callback body fields:</strong> <code>success</code> (boolean, required) indicates whether processing succeeded; <code>responseData</code> (JSON, optional) passes result data back to the monday.com platform when <code>success</code> is <code>true</code>. monday.com responds with <strong>HTTP 202</strong> when accepted.</p>

    <p><strong>Best for:</strong> Complex calculations, external API calls, database operations, file processing</p>
  </Tab>

  <Tab title="Synchronous Mode">
    <ul>
      <li>Respond within <strong>30 seconds</strong> with <strong>HTTP 200</strong> (success, with optional JSON response body) or <strong>4XX</strong> (failure)</li>
      <li>Do not call <code>back_to_url</code> - the HTTP response body is returned directly to the monday.com platform</li>
      <li>Use when processing is fast and immediate feedback is required</li>
    </ul>

    <p>
      <strong>Best for:</strong> Simple validations, quick data transforms, immediate error responses
    </p>
  </Tab>
</Tabs>

# Event payloads

The `data.payload` object inside the webhook request body contains fields specific to each event `type`. Use the tabs below to inspect the `data.payload` structure for every supported event.

## Board view event payloads

All board view lifecycle events share the same `data.payload` structure. For `delete` and `restore` events, the source and target IDs match.

```json Board View Duplicate
{
  "source_account_id": 12345,
  "target_account_id": 12345,
  "source_board_id": 111222333,
  "target_board_id": 444555666,
  "source_board_view_id": 777888,
  "target_board_view_id": 999000
}
```
```json Board View Delete
{
  "source_account_id": 12345,
  "target_account_id": 12345,
  "source_board_id": 111222333,
  "target_board_id": 111222333,
  "source_board_view_id": 777888,
  "target_board_view_id": 777888
}
```
```json Board View Restore
{
  "source_account_id": 12345,
  "target_account_id": 12345,
  "source_board_id": 111222333,
  "target_board_id": 111222333,
  "source_board_view_id": 777888,
  "target_board_view_id": 777888
}
```

| Field                  | Type   | Description                         |
| :--------------------- | :----- | :---------------------------------- |
| `source_account_id`    | number | Account ID of the source board view |
| `target_account_id`    | number | Account ID of the target board view |
| `source_board_id`      | number | Board ID of the source board view   |
| `target_board_id`      | number | Board ID of the target board view   |
| `source_board_view_id` | number | ID of the source board view         |
| `target_board_view_id` | number | ID of the target board view         |

## Column extension event payloads

```json Column Extension Duplicate
{
  "source_account_id": 12345,
  "target_account_id": 12345,
  "source_board_id": 111222333,
  "target_board_id": 444555666,
  "source_board_column_id": "status",
  "target_board_column_id": "status_1",
  "event_action_origin": "duplicate_column"
}
```
```json Column Extension Delete
{
  "account_id": 12345,
  "board_id": 111222333,
  "board_column_id": "status",
  "event_action_origin": "delete_column"
}
```
```json Column Extension Export
{
  "version_identifier": "v1.0.0",
  "is_public_solution": true,
  "solution_app_feature_id": 10000789,
  "solution_app_feature_reference_id": 10000456,
  "request_id": "req_01J9X8Z2K5M3N7P4Q6R8",
  "path": "boards/column_extensions/10000456_column_extension/",
  "columns": {
    "111222333": ["status", "text_1"]
  },
  "type": "column_extension"
}
```

| Event type                                 | Field                                                              | Notes                                                                                                                                                                                                                         |
| :----------------------------------------- | :----------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppFeatureBoardColumnExtension:duplicate` | `event_action_origin`                                              | Indicates why the duplication occurred (for example, `duplicate_column` or `duplicate_board`)                                                                                                                                 |
| `AppFeatureBoardColumnExtension:delete`    | `account_id`, `board_id`, `board_column_id`, `event_action_origin` | Identifies the board and column where the extension was removed (`event_action_origin` is typically `delete_column`)                                                                                                          |
| `AppFeatureBoardColumnExtension:export`    | `columns`                                                          | Object mapping board ID strings to arrays of exported column IDs. Accompanied by `version_identifier`, `is_public_solution`, `solution_app_feature_id`, `solution_app_feature_reference_id`, `request_id`, `path`, and `type` |

## Custom column event payloads

```json Custom Column Create
{
  "source_account_id": 12345,
  "source_board_id": 111222333,
  "source_board_column_id": "custom_col_1",
  "board_column_type": "custom_column",
  "event_action_origin": "create_column"
}
```
```json Custom Column Delete
{
  "source_account_id": 12345,
  "source_board_id": 111222333,
  "source_board_column_id": "custom_col_1",
  "board_column_type": "custom_column"
}
```

| Field                    | Type           | Description                                                          |
| :----------------------- | :------------- | :------------------------------------------------------------------- |
| `source_account_id`      | number \| null | Account ID of the board (optional/nullable)                          |
| `source_board_id`        | number         | ID of the board containing the custom column                         |
| `source_board_column_id` | string         | ID of the custom column                                              |
| `board_column_type`      | string         | Column type identifier                                               |
| `event_action_origin`    | string         | Included on `create` events to indicate the origin (`create_column`) |

## Custom object event payloads

```json Object Create
{
  "object_id": 123456789,
  "object_name": "Project Tracker",
  "workspace_id": 987654
}
```
```json Object Duplicate
{
  "object_id": 234567890,
  "object_name": "Project Tracker (copy)",
  "workspace_id": 987654,
  "source_object_id": 123456789
}
```
```json Object Delete
{
  "object_id": 123456789,
  "object_name": "Project Tracker",
  "workspace_id": 987654
}
```
```json Object Archive
{
  "object_id": 123456789,
  "object_name": "Project Tracker",
  "workspace_id": 987654
}
```
```json Object Restore
{
  "object_id": 123456789,
  "object_name": "Project Tracker",
  "workspace_id": 987654,
  "unarchive": true
}
```
```json Object Publish
{
  "object_id": 123456789,
  "object_name": "Project Tracker",
  "workspace_id": 987654
}
```
```json Object Unpublish
{
  "object_id": 123456789,
  "object_name": "Project Tracker",
  "workspace_id": 987654
}
```
```json Object Update Attributes
{
  "object_id": 123456789,
  "updated_attributes": {
    "name": "Q1 Project Tracker",
    "description": "Updated description"
  }
}
```
```json Object Import
{
  "mapping": {
    "boards_map": {
      "111222333": "444555666"
    },
    "pulses_map": {
      "10001": "20001"
    },
    "workspaces_map": {
      "555": "987654"
    },
    "folders_map": {
      "777": "888"
    }
  },
  "workspace_id": 987654,
  "version_identifier": "v1.0.0",
  "is_public_solution": true
}
```

| Event type                                                                        | Field                                      | Notes                                                                                                                                                                                                                                                                     |
| :-------------------------------------------------------------------------------- | :----------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AppFeatureObject:create`, `AppFeatureObject:duplicate`                           | `workspace_id`, `source_object_id`         | `workspace_id` is nullable on both events. On `duplicate`, `source_object_id` (nullable) holds the ID of the original object                                                                                                                                              |
| `AppFeatureObject:delete`, `AppFeatureObject:archive`, `AppFeatureObject:restore` | `object_id`, `object_name`, `workspace_id` | Nullable in the payload schema. `restore` also includes `unarchive` (boolean): `true` when restored from the archive, `false` when restored from the recycle bin                                                                                                          |
| `AppFeatureObject:update_attributes`                                              | `updated_attributes`                       | Object mapping updated attribute names (such as `name` and `description`) to their new string values or `null`                                                                                                                                                            |
| `AppFeatureObject:import`                                                         | `mapping`, `workspace_id`, optional fields | `mapping` maps entity group keys (`boards_map`, `pulses_map`, `workspaces_map`, `folders_map`) to source-to-target ID maps. Optional fields include `version_identifier` (string), `is_public_solution` (boolean), `version` (string), and `third_party_options` (object) |

# Timeouts

Timeout limits depend on whether the subscription runs in synchronous or asynchronous mode:

| Mode                            | Timeout                                                | Duration   | Behavior when exceeded                                                                                                 |
| :------------------------------ | :----------------------------------------------------- | :--------- | :--------------------------------------------------------------------------------------------------------------------- |
| Synchronous (`is_sync: true`)   | HTTP request timeout                                   | 30 seconds | Request aborts and returns a `504 Gateway Timeout` error to the caller. Not retried                                    |
| Asynchronous (`is_sync: false`) | Initial HTTP request timeout                           | 60 seconds | Request aborts and enters queue-level retries. See [Retries](#retries)                                                 |
| Asynchronous (`is_sync: false`) | `back_to_url` callback timeout (after HTTP 202)        | 5 minutes  | Event is marked as failed and monday.com is notified. Any subsequent `POST` to `back_to_url` returns `400 Bad Request` |
| Both                            | `Authorization` JWT and `back_to_url` token expiration | 10 minutes | Tokens expire after 10 minutes (`exp` claim). Calls to `back_to_url` with an expired token return `401 Unauthorized`   |

<Callout icon="🚧" theme="warn">
  In asynchronous mode, respond with HTTP 202 within 60 seconds and send the callback to `back_to_url` within 5 minutes. Do not hold the initial HTTP connection open for long-running work.
</Callout>

# Retries

Retry behavior depends on the subscription mode and the type of failure returned by your webhook endpoint:

| Outcome                                     | Synchronous mode (`is_sync: true`)  | Asynchronous mode (`is_sync: false`)                                        |
| :------------------------------------------ | :---------------------------------- | :-------------------------------------------------------------------------- |
| HTTP `200` / `202`                          | Completed (no retry)                | Completed on `200`; accepted and awaiting `back_to_url` on `202` (no retry) |
| HTTP `4xx` (400-499)                        | Not retried; fails immediately      | Not retried; event is marked as failed immediately                          |
| HTTP `5xx` (500-599)                        | Not retried; fails immediately      | Retried with immediate HTTP retries and queue-level retries (details below) |
| Request timeout                             | Not retried; fails after 30 seconds | Retried at the queue level after each 60-second timeout (details below)     |
| Connection / network error (no HTTP status) | Not retried; fails immediately      | Not retried; event is marked as failed immediately                          |

## Asynchronous retry schedule

In asynchronous mode, retryable failures use exponential backoff:

* **HTTP `5xx` responses:** Each queue delivery makes up to **3 immediate HTTP attempts** (1 initial request plus 2 retries) with exponential backoff starting at **1 second** (1.5x multiplier). If all 3 attempts fail with `5xx`, the job is retried in the queue up to **3 total job attempts** with exponential backoff starting at **15 seconds** (15 seconds before attempt 2, 30 seconds before attempt 3) - up to **9 total HTTP requests** before the event is marked as failed.
* **Request timeouts (60 seconds):** Timed-out requests skip immediate HTTP retries and are retried at the queue level up to **3 total attempts** with exponential backoff starting at **15 seconds** (15 seconds before attempt 2, 30 seconds before attempt 3).

Once all retry attempts are exhausted, monday.com marks the lifecycle event as failed and notifies the platform.

<Callout icon="👍" theme="okay">
  Make your webhook handler idempotent. Because retries can deliver the same event more than once (for example, if your server processes an event but times out before sending a response), safely handle duplicate deliveries without repeating side effects.
</Callout>

<br />
