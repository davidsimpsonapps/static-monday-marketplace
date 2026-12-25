---
updatedAt: 2026-12-10T14:17:34.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# API Feedback

Report a bug, a missing capability, a documentation problem, or general feedback about the monday API using the platform API

The API feedback mutation lets you report a bug, a missing capability, a documentation problem, or general feedback about the monday API.

<Callout icon="🚧" theme="warn">
  **Only available in API versions [`2026-10`](https://developer.monday.com/api-reference/docs/release-notes#2026-10) and later**
</Callout>

**Do not include any personally identifiable information (PII) in a report, such as names, email addresses, phone numbers, or any other personal data.**

Input types, result types, and enums used below are documented in [API Feedback other types](https://developer.monday.com/api-reference/docs/api-feedback-other-types).

***

# Mutations

## `submit_api_feedback`

Reports a bug, a missing capability, a documentation problem, or general feedback about the monday API. Returns [`SubmitApiFeedbackResult`](https://developer.monday.com/api-reference/docs/api-feedback-other-types#submitapifeedbackresult).

### Arguments

| Argument | Type                                                                             | Description           |
| :------- | :------------------------------------------------------------------------------- | :-------------------- |
| `input`  | [`SubmitApiFeedbackInput!`](https://developer.monday.com/api-reference/docs/api-feedback-other-types#submitapifeedbackinput) | The report to submit. |

### Fields

| Field         | Type       | Description                                                          |
| :------------ | :--------- | :------------------------------------------------------------------- |
| `success`     | `Boolean!` | `true` when the report was accepted.                                 |
| `feedback_id` | `ID!`      | The ID of the report. Give it when you follow up on the same report. |

### Example

```graphql GraphQL
mutation {
  submit_api_feedback(
    input: {
      kind: feature_request
      title: "Move an item to the top of its group"
      description: "I looked for a way to reorder items in a group and could not find one in the API."
      field_path: "Mutation.reorder_items"
      outcome: performed_action_in_ui
    }
  ) {
    success
    feedback_id
  }
}
```
