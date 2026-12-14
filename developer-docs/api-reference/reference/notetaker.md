---
updatedAt: 2026-12-14T07:19:47.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Notetaker

Learn how to query meetings and recordings using the notetaker API

The notetaker API provides access to meeting recordings, transcripts, summaries, and action items from monday.com's built-in notetaker feature.

<Callout icon="🚧" theme="warn">
  **Only available in API versions [`2026-04`](https://developer.monday.com/api-reference/docs/release-notes#2026-04) and later**
</Callout>

***

# Queries

## `notetaker.meetings`

The top-level `notetaker` field returns a `NotetakerQueries` object. The `meetings` query on that namespace retrieves paginated meetings that have completed recordings. In versions `2027-01` and later, set `filters.include_unrecorded` to `true` to also list meetings the notetaker did not record, and read `recording_status` on each meeting to tell them apart.

### Arguments

| Argument  | Type                                                                                                                    | Description                                                                                                                              |
| :-------- | :---------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `limit`   | `Int`                                                                                                                   | Maximum number of meetings to return. Default: `10`. Allowed range: 1–100.                                                               |
| `cursor`  | `String`                                                                                                                | Pagination cursor from the previous response's `page_info.cursor`.                                                                       |
| `filters` | [`MeetingsFilterInput`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingsfilterinput) | Optional. Filter by meeting IDs, search text, access level, or (in versions `2027-01` and later) whether to include unrecorded meetings. |

### Returns

[`MeetingsResponse`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingsresponse) — includes a `meetings` array and `page_info` for cursor-based pagination.

```graphql GraphQL
query {
  notetaker {
    meetings(limit: 10, filters: { access: ALL }) {
      meetings {
        title
        start_time
        end_time
        recording_duration
        summary
        access_type
        meeting_link
        participants { email }
        topics {
          title
          talking_points { content }
        }
        action_items {
          content
          is_completed
          owner
          due_date
        }
      }
      page_info {
        has_next_page
        cursor
      }
    }
  }
}
```

To read speaker and turn-taking statistics, select `dynamics` on a meeting. This example works in versions `2027-01` and later.

```graphql GraphQL
query {
  notetaker {
    meetings(limit: 1, filters: { access: ALL }) {
      meetings {
        title
        dynamics {
          total_talk_time_seconds
          turn_switches_per_minute
          interruption_count
          longest_monologue {
            speaker
            duration_seconds
            start_time_seconds
          }
          silent_attendees
          speaker_stats {
            speaker
            talk_time_seconds
            talk_time_percentage
            questions_asked
          }
        }
      }
    }
  }
}
```

***

## `notetaker.settings`

Retrieve the current user's Notetaker setup: access, calendar connection and auto-join settings. Call it first when a user asks to set up Notetaker or have it join their meetings, and act on `status`. **Only available in versions `2027-01` and later.**

It answers even when the user has no access, with `reason` saying why. This holds only when `settings` is queried on its own: other fields in the same request are permission-checked and return a 403 for users without access. It returns `null` when the feature is not enabled for the account. Reading never creates settings. To change auto-join, use the `update_notetaker_settings` MCP tool.

```graphql GraphQL
query {
  notetaker {
    settings {
      status
      has_access
      reason
      calendar_connected
      setup_url
      instructions
      auto_join {
        self_hosted
        invited
        locked {
          self_hosted
          invited
        }
      }
    }
  }
}
```

### Returns

[`NotetakerSettings`](https://developer.monday.com/api-reference/reference/notetaker-other-types#notetakersettings) — the first unmet setup step in `status`, with `instructions` saying what to do next.

***

## Fields on `Meeting`

| Field                      | Type                                                                                                                                        | Description                                                                                                                                                                                                                                                                                                                                                                         |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                    | `String`                                                                                                                                    | Meeting title.                                                                                                                                                                                                                                                                                                                                                                      |
| `start_time`               | `String`                                                                                                                                    | Meeting start time.                                                                                                                                                                                                                                                                                                                                                                 |
| `end_time`                 | `String`                                                                                                                                    | Meeting end time.                                                                                                                                                                                                                                                                                                                                                                   |
| `recording_duration`       | `Int`                                                                                                                                       | Recording length in milliseconds.                                                                                                                                                                                                                                                                                                                                                   |
| `recording`                | [`MeetingRecording`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingrecording)                           | A temporary download link for the meeting recording: video for bot and desktop recordings, audio for mobile recordings and phone calls. `null` when the meeting has no recording. Only a limited number of recordings can be requested per query, so request `recording` for a few meetings at a time or use a smaller `limit`. **Only available in versions `2027-01` and later.** |
| `summary`                  | `String`                                                                                                                                    | Meeting summary (markdown).                                                                                                                                                                                                                                                                                                                                                         |
| `access_type`              | [`MeetingAccess`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingaccess)                                 | How the current user relates to the meeting.                                                                                                                                                                                                                                                                                                                                        |
| `meeting_link`             | `String`                                                                                                                                    | Link to the meeting.                                                                                                                                                                                                                                                                                                                                                                |
| `series_id`                | `ID`                                                                                                                                        | ID of the recurring calendar series the meeting belongs to. `null` for one-off meetings and meetings without a calendar event. **Only available in versions `2027-01` and later.**                                                                                                                                                                                                  |
| `participants`             | [`[Participant]`](https://developer.monday.com/api-reference/reference/notetaker-other-types#participant)                                   | People associated with the meeting.                                                                                                                                                                                                                                                                                                                                                 |
| `topics`                   | [`[Topic]`](https://developer.monday.com/api-reference/reference/notetaker-other-types#topic)                                               | Discussion topics and talking points.                                                                                                                                                                                                                                                                                                                                               |
| `action_items`             | [`[ActionItem]`](https://developer.monday.com/api-reference/reference/notetaker-other-types#actionitem)                                     | Action items captured from the meeting.                                                                                                                                                                                                                                                                                                                                             |
| `transcript`               | [`[TranscriptEntry]`](https://developer.monday.com/api-reference/reference/notetaker-other-types#transcriptentry)                           | Transcript segments with timing and speaker metadata.                                                                                                                                                                                                                                                                                                                               |
| `dynamics`                 | [`MeetingDynamics`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingdynamics)                             | Speaker and turn-taking statistics computed from the transcript. `null` when the meeting has no transcript or the statistics have not been computed yet. **Only available in versions `2027-01` and later.**                                                                                                                                                                        |
| `workspaces`               | [`[MeetingWorkspace!]!`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingworkspace)                       | The workspaces this meeting is linked to that the current user can open. **Only available in versions `2027-01` and later.**                                                                                                                                                                                                                                                        |
| `recording_status`         | [`MeetingRecordingStatus!`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingrecordingstatus)              | Whether the notetaker recorded the meeting. Only `RECORDED` meetings have a summary, topics, action items and a transcript; for any other status those fields are empty. **Only available in versions `2027-01` and later.**                                                                                                                                                        |
| `recording_failure_reason` | [`MeetingRecordingFailureReason`](https://developer.monday.com/api-reference/reference/notetaker-other-types#meetingrecordingfailurereason) | Why the notetaker could not record the meeting. `null` unless `recording_status` is `FAILED`. **Only available in versions `2027-01` and later.**                                                                                                                                                                                                                                   |

### Example: request a meeting recording

`recording` is available only in versions `2027-01` and later, so send this query with the `API-Version: 2027-01` header. Download the file with an HTTP GET of `url`, and request a new link if the download returns `403` or `expires_at` has passed.

```graphql GraphQL
query {
  notetaker {
    meetings(limit: 1) {
      meetings {
        title
        recording {
          url
          media_type
          expires_at
        }
      }
    }
  }
}
```

```json
{
  "data": {
    "notetaker": {
      "meetings": {
        "meetings": [
          {
            "title": "Weekly sync",
            "recording": {
              "url": "https://<signed-download-url>",
              "media_type": "VIDEO",
              "expires_at": "<link expiry time>"
            }
          }
        ]
      }
    }
  }
}
```

`TalkingPoint` objects under `topics` expose **`content` only** — they do **not** include a `start_time` field (confirmed via API testing).

### Example: find a meeting that was not recorded

By default, `meetings` returns only recorded meetings. If a meeting you expect is missing, query again with `include_unrecorded: true` and a `start_time_from` / `start_time_to` window around it, without `search`. Then read `recording_status`. This example works in versions `2027-01` and later.

```graphql GraphQL
query {
  notetaker {
    meetings(
      limit: 10
      filters: {
        access: ALL
        include_unrecorded: true
        start_time_from: "2027-01-12T00:00:00Z"
        start_time_to: "2027-01-13T00:00:00Z"
      }
    ) {
      meetings {
        title
        start_time
        recording_status
        recording_failure_reason
      }
    }
  }
}
```

```json
{
  "data": {
    "notetaker": {
      "meetings": {
        "meetings": [
          {
            "title": "Weekly sync",
            "start_time": "2027-01-12T09:00:00Z",
            "recording_status": "RECORDED",
            "recording_failure_reason": null
          },
          {
            "title": "Customer call",
            "start_time": "2027-01-12T14:00:00Z",
            "recording_status": "FAILED",
            "recording_failure_reason": "WAITING_ROOM_NOT_ADMITTED"
          }
        ]
      }
    }
  }
}
```

Only `RECORDED` meetings have a summary, topics, action items and a transcript. For `IN_PROGRESS`, the notetaker is still recording or saving the meeting, and the summary follows once the recording is saved. For `FAILED` or `NOT_RECORDED`, the meeting was not recorded; for `FAILED`, `recording_failure_reason` says why.

For field-level details on nested types, see [Other types](https://developer.monday.com/api-reference/reference/notetaker-other-types).

***

# Mutations

* **Required scope: `meetings:write` or `users:write`**

## `update_notetaker_auto_join_settings`

Agents should change auto-join with the `update_notetaker_settings` MCP tool instead. Updates which meetings Notetaker joins automatically for the current user; omitted arguments are left unchanged. The `instructions` field on [`notetaker.settings`](https://developer.monday.com/api-reference/reference/notetaker#notetakersettings) says when to call this mutation and with which arguments. **Only available in versions `2027-01` and later.**

Returns [`NotetakerAutoJoinSettings`](https://developer.monday.com/api-reference/reference/notetaker-other-types#notetakerautojoinsettings), the user's effective settings after account-level locks are applied.

```graphql GraphQL
mutation {
  update_notetaker_auto_join_settings(self_hosted: ALL, invited: EXTERNAL) {
    self_hosted
    invited
    locked {
      self_hosted
      invited
    }
  }
}
```

### Arguments

| Argument      | Type                                                                                                                        | Description                                                               |
| :------------ | :-------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------ |
| `self_hosted` | [`NotetakerAutoJoinMode`](https://developer.monday.com/api-reference/reference/notetaker-other-types#notetakerautojoinmode) | Which meetings the user hosts that Notetaker joins automatically.         |
| `invited`     | [`NotetakerAutoJoinMode`](https://developer.monday.com/api-reference/reference/notetaker-other-types#notetakerautojoinmode) | Which meetings the user is invited to that Notetaker joins automatically. |

### Errors

| Error                                                                                                        | Description                                                                                             |
| :----------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| `AUTO_JOIN_FIELD_LOCKED`                                                                                     | An account admin locked a requested setting to a different value. `extensions.field` names the setting. |
| `NOTETAKER_SETTINGS_DISABLED`                                                                                | The feature is off for the account.                                                                     |
| `403` with `reason` `notetaker-not-allowed-per-scope`, `account-blocked`, `user-blocked` or `ai-not-allowed` | The user has no Notetaker access.                                                                       |

The setting is saved even when the user or account is out of AI credits.
