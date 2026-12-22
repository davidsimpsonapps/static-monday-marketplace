---
updatedAt: 2026-12-17T15:07:16.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Board activity logs

Query board-scoped activity_logs on the Board type (nested under boards)

This page documents the **`activity_logs`** field on **[`Board`](https://developer.monday.com/api-reference/reference/boards#fields)** — nested only under a [`boards`](https://developer.monday.com/api-reference/docs/boards#queries) query.

For **user-level** activity (`users { activity_logs }`), rate limits, the **`2026-07`** API version requirement, and the roadmap for cross-board / cross-user queries, see the main **[Activity logs](https://developer.monday.com/api-reference/docs/activity-logs)** guide.

[Activity logs](https://support.monday.com/hc/en-us/articles/115005310745-What-is-the-Activity-Log-) on a board are records of actions performed on that board. You can use them to see which actions were performed, when, and by whom.

# Queries

## Get board activity logs

* **Required scope: `boards:read`**
* **Limit: up to 10,000 logs**
* Returns an array containing metadata about a collection of activity logs from a specific board in reverse chronological order
* Can only be nested within a [`boards`](https://developer.monday.com/api-reference/docs/boards#queries) query

```graphql GraphQL
query {
  boards(
    ids: [1234567890]
  ) {
    activity_logs(
      from: "2021-07-23T00:00:00Z"
      to: "2021-07-26T00:00:00Z"
    ) {
      id
      event
      data
    }
  }
}
```
```javascript JavaScript
import { ApiClient } from "@mondaydotcomorg/api";
const mondayApiClient = new ApiClient({ token: myToken });

const query = `query ($board_id: [ID!], $from: ISO8601DateTime!, $to: ISO8601DateTime!) { boards (ids: $board_id) { activity_logs (from: $from, to: $to) { id event data }}}`;
const variables = {
  board_id: 1234567890,
  from: "2024-07-23T00:00:00Z",
  to: "2024-07-26T00:00:00Z",
};
const response = await mondayApiClient.request(query, variables);
```

### Arguments

| Argument     | Type              | Description                                                                                                                                                                                                     |
| :----------- | :---------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| column\_ids  | `[String]`        | The specific columns to return events for.                                                                                                                                                                      |
| event\_types | `[String!]`       | The specific event types to return events for, such as `create_pulse` or `delete_pulse`. See [Event types](#event-types) below for the full list of values. **Only available in versions `2027-01` and later.** |
| from         | `ISO8601DateTime` | From timestamp (ISO8601).                                                                                                                                                                                       |
| group\_ids   | `[String]`        | The specific groups to return events for.                                                                                                                                                                       |
| item\_ids    | `[ID!]`           | The specific items to return events for.                                                                                                                                                                        |
| limit        | `Int`             | The number of activity log events to return. The default is 25.                                                                                                                                                 |
| page         | `Int`             | The page number to return. Starts at 1.                                                                                                                                                                         |
| to           | `ISO8601DateTime` | To timestamp (ISO8601).                                                                                                                                                                                         |
| user\_ids    | `[ID!]`           | The specific users to return events for.                                                                                                                                                                        |

### Fields

<Table align={["left","left","left","left"]}>
  <thead>
    <tr>
      <th>
        Field
      </th>

      <th>
        Type
      </th>

      <th>
        Description
      </th>

      <th>
        Enum Values
      </th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>
        account_id
      </td>

      <td>
        `String!`
      </td>

      <td>
        The unique identifier of the account that initiated the event.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        data
      </td>

      <td>
        `String!`
      </td>

      <td>
        The item's column values.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        entity
      </td>

      <td>
        `String!`
      </td>

      <td>
        The entity of the event that was changed. Use this field — `entity_id` is not available on `ActivityLogType`.
      </td>

      <td>
        `board`  
        `pulse`
      </td>
    </tr>

    <tr>
      <td>
        event
      </td>

      <td>
        `String!`
      </td>

      <td>
        The action that took place.
      </td>

      <td>
        See [Event types](#event-types) below for the full list of values.
      </td>
    </tr>

    <tr>
      <td>
        id
      </td>

      <td>
        `String!`
      </td>

      <td>
        The unique identifier of the activity log event.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        user_id
      </td>

      <td>
        `String!`
      </td>

      <td>
        The unique identifier of the user who initiated the event.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        created_at
      </td>

      <td>
        `String!`
      </td>

      <td>
        The time of the event in 17-digit Unix time. To convert the timestamp to UNIX time in milliseconds, divide the 17-digit value by 10,000 and round to the nearest integer. For UNIX time in seconds, divide the value by 10,000,000.
      </td>

      <td>

      </td>
    </tr>
  </tbody>
</Table>

# Event types

Every activity log entry has an `event` field that tells you which action took place. The table below lists the event types that can appear in a board's activity log, with a short description of what each one means. New event types may be added over time.

<Table align={["left","left"]}>
  <thead>
    <tr>
      <th>
        Event
      </th>

      <th>
        Description
      </th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>
        `add_owner`
      </td>

      <td>
        A user was made an owner of an item or board.
      </td>
    </tr>

    <tr>
      <td>
        `archive_group`
      </td>

      <td>
        A group on a board was archived.
      </td>
    </tr>

    <tr>
      <td>
        `archive_group_pulse`
      </td>

      <td>
        An item was archived because its group was archived.
      </td>
    </tr>

    <tr>
      <td>
        `archive_pulse`
      </td>

      <td>
        An item was archived.
      </td>
    </tr>

    <tr>
      <td>
        `batch_change_pulses_column_value`
      </td>

      <td>
        The value of one column was changed on several items at once.
      </td>
    </tr>

    <tr>
      <td>
        `batch_delete_pulses`
      </td>

      <td>
        Several items were deleted or archived in a single action.
      </td>
    </tr>

    <tr>
      <td>
        `board_archived`
      </td>

      <td>
        A board was archived.
      </td>
    </tr>

    <tr>
      <td>
        `board_button_click`
      </td>

      <td>
        A built-in button on a board, such as the button that starts or completes a sprint, was clicked.
      </td>
    </tr>

    <tr>
      <td>
        `board_deleted`
      </td>

      <td>
        A board was deleted and moved to the trash.
      </td>
    </tr>

    <tr>
      <td>
        `board_disconnect`
      </td>

      <td>
        A board was disconnected from another board through a board relation column.
      </td>
    </tr>

    <tr>
      <td>
        `board_restored`
      </td>

      <td>
        A board was restored after being archived or deleted.
      </td>
    </tr>

    <tr>
      <td>
        `board_state_changed`
      </td>

      <td>
        A board’s state was changed, for example from active to archived or deleted.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_added`
      </td>

      <td>
        A view was added to a board.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_changed`
      </td>

      <td>
        A board view’s name or settings were changed.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_deleted`
      </td>

      <td>
        A board view was deleted.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_disabled`
      </td>

      <td>
        Public sharing of a board view was turned off.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_duplicated`
      </td>

      <td>
        A board view was duplicated.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_enabled`
      </td>

      <td>
        Public sharing of a board view was turned on.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_locked`
      </td>

      <td>
        A board view was locked.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_regenerate_token`
      </td>

      <td>
        The public link of a form or shared board view was regenerated.
      </td>
    </tr>

    <tr>
      <td>
        `board_view_unlocked`
      </td>

      <td>
        A board view was unlocked.
      </td>
    </tr>

    <tr>
      <td>
        `board_workspace_id_changed`
      </td>

      <td>
        A board’s workspace was set or changed.
      </td>
    </tr>

    <tr>
      <td>
        `change_column_settings`
      </td>

      <td>
        A column’s settings were changed on a board.
      </td>
    </tr>

    <tr>
      <td>
        `create_column`
      </td>

      <td>
        A column was added to a board.
      </td>
    </tr>

    <tr>
      <td>
        `create_group`
      </td>

      <td>
        A group was added to a board.
      </td>
    </tr>

    <tr>
      <td>
        `create_pulse`
      </td>

      <td>
        An item or subitem was created on a board.
      </td>
    </tr>

    <tr>
      <td>
        `data_validation`
      </td>

      <td>
        The data validation rules of a board column, such as required fields, were changed.
      </td>
    </tr>

    <tr>
      <td>
        `delete_column`
      </td>

      <td>
        A column was deleted from a board.
      </td>
    </tr>

    <tr>
      <td>
        `delete_group`
      </td>

      <td>
        A group was deleted from a board.
      </td>
    </tr>

    <tr>
      <td>
        `delete_group_pulse`
      </td>

      <td>
        An item was deleted because its group was deleted.
      </td>
    </tr>

    <tr>
      <td>
        `delete_pulse`
      </td>

      <td>
        An item was deleted.
      </td>
    </tr>

    <tr>
      <td>
        `move_pulse_from_board`
      </td>

      <td>
        An item was moved out of a board to another board.
      </td>
    </tr>

    <tr>
      <td>
        `move_pulse_from_group`
      </td>

      <td>
        An item was moved from one group to another.
      </td>
    </tr>

    <tr>
      <td>
        `move_pulse_into_board`
      </td>

      <td>
        An item was moved into a board from another board.
      </td>
    </tr>

    <tr>
      <td>
        `move_subitem`
      </td>

      <td>
        A subitem was moved to a different parent item.
      </td>
    </tr>

    <tr>
      <td>
        `remove_owner`
      </td>

      <td>
        A user was changed from owner to subscriber of an item or board.
      </td>
    </tr>

    <tr>
      <td>
        `restore_column`
      </td>

      <td>
        A deleted column was restored on a board.
      </td>
    </tr>

    <tr>
      <td>
        `restore_group`
      </td>

      <td>
        An archived or deleted group was restored on a board.
      </td>
    </tr>

    <tr>
      <td>
        `restore_pulse`
      </td>

      <td>
        An item was restored after being deleted or archived.
      </td>
    </tr>

    <tr>
      <td>
        `set_entity_board_role`
      </td>

      <td>
        The board role of a user or team was changed.
      </td>
    </tr>

    <tr>
      <td>
        `subscribe`
      </td>

      <td>
        A user was subscribed to an item or board.
      </td>
    </tr>

    <tr>
      <td>
        `unsubscribe`
      </td>

      <td>
        A user was unsubscribed from an item or board.
      </td>
    </tr>

    <tr>
      <td>
        `update_board_granular_permissions`
      </td>

      <td>
        A specific permission of a board role was turned on or off.
      </td>
    </tr>

    <tr>
      <td>
        `update_board_name`
      </td>

      <td>
        A board’s name was set or changed.
      </td>
    </tr>

    <tr>
      <td>
        `update_board_nickname`
      </td>

      <td>
        A board’s item terminology, the word used for its items, was changed.
      </td>
    </tr>

    <tr>
      <td>
        `update_board_permissions`
      </td>

      <td>
        A board’s default editing permissions were changed.
      </td>
    </tr>

    <tr>
      <td>
        `update_board_view_permissions`
      </td>

      <td>
        A board’s restriction on who can view its items was turned on or off.
      </td>
    </tr>

    <tr>
      <td>
        `update_column_name`
      </td>

      <td>
        A column on a board was renamed.
      </td>
    </tr>

    <tr>
      <td>
        `update_column_value`
      </td>

      <td>
        The value of a column on an item was changed.
      </td>
    </tr>

    <tr>
      <td>
        `update_group_color`
      </td>

      <td>
        A group’s color was changed.
      </td>
    </tr>

    <tr>
      <td>
        `update_group_name`
      </td>

      <td>
        A group on a board was renamed.
      </td>
    </tr>

    <tr>
      <td>
        `update_name`
      </td>

      <td>
        An item was renamed.
      </td>
    </tr>
  </tbody>
</Table>

***

<br />
