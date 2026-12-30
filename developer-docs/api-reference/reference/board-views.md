---
updatedAt: 2026-12-29T08:10:16.000Z
agentTools:
  siteIndex: https://developer.monday.com/llms.txt
  projectIndex: https://developer.monday.com/api-reference/llms.txt
---

# Views

Learn how to read, create, update, and delete monday.com board views using the platform API

monday.com [board views](https://support.monday.com/hc/en-us/articles/360001267945-The-board-views) allow you to visualize your board data differently through colors, shapes, and graphs.

# Queries

## Get views

* Returns an array containing metadata about a collection of board views
* Must be nested inside a `boards` query

```graphql GraphQL
query {
  boards(
    ids: [1234567890]
  ) {
    views {
      type
      settings_str
      view_specific_data_str
      name
      id
    }
  }
}
```
```javascript JavaScript
import { ApiClient } from "@mondaydotcomorg/api";
const mondayApiClient = new ApiClient({ token: myToken });

const query = `query ($board: [ID!]) { boards (ids: $board) { views { id name type } } }`
const variables = {
  board: 1234567
}
const response = await mondayApiClient.request(query, variables);
```

### Arguments

| Argument | Type     | Description                                 |
| :------- | :------- | :------------------------------------------ |
| ids      | `[ID!]`  | The specific board IDs to return views for. |
| type     | `String` | The specific type of views to return.       |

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
        access_level
      </td>

      <td>
        `BoardViewAccessLevel!`
      </td>

      <td>
        The user's board view access level.
      </td>

      <td>
        `edit`  
        `view`
      </td>
    </tr>

    <tr>
      <td>
        conditional_formatting_settings
      </td>

      <td>
        [`[BoardViewConditionalFormattingCondition!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#boardviewconditionalformattingcondition)
      </td>

      <td>
        Conditional formatting rules that highlight rows or cells based on column values. **Only available in API versions [`2027-04`](https://developer.monday.com/api-reference/docs/release-notes#2027-04) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter
      </td>

      <td>
        `JSON`
      </td>

      <td>
        The view's filter metadata.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter_team_id
      </td>

      <td>
        `Int`
      </td>

      <td>
        The team ID the view is filtered by.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter_user_id
      </td>

      <td>
        `Int`
      </td>

      <td>
        The user ID the view is filtered by.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        id
      </td>

      <td>
        `ID!`
      </td>

      <td>
        The view's unique identifier.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        is_pinned
      </td>

      <td>
        `Boolean`
      </td>

      <td>
        Whether the view is pinned. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        name
      </td>

      <td>
        `String!`
      </td>

      <td>
        The view's name.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        settings
      </td>

      <td>
        `JSON`
      </td>

      <td>
        The view's settings. The structure varies by view type.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        settings_str
      </td>

      <td>
        `String!`
      </td>

      <td>
        The view's settings.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        sort
      </td>

      <td>
        `JSON`
      </td>

      <td>
        The view's sort metadata.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        source_view_id
      </td>

      <td>
        `ID`
      </td>

      <td>
        The unique identifier of the original view this was duplicated from (if applicable).
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        subitems_sort
      </td>

      <td>
        [`[BoardViewOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#boardvieworderby)
      </td>

      <td>
        The sort order applied to the subitems of the board view. **Only available in API versions [`2027-04`](https://developer.monday.com/api-reference/docs/release-notes#2027-04) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        tags
      </td>

      <td>
        `[String!]`
      </td>

      <td>
        The view's tags.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        type
      </td>

      <td>
        `String!`
      </td>

      <td>
        The view's type.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        view_specific_data_str
      </td>

      <td>
        `String!`
      </td>

      <td>
        Specific board view data (only supported for forms).
      </td>

      <td>

      </td>
    </tr>
  </tbody>
</Table>

# Mutations

**Required scope:`boards:write`**

## Create view

Creates a new board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

```graphql GraphQL
mutation {
  create_view(
    board_id: 1234567890
    type: APP
    name: "My app view"
    settings: {
      app_feature_id: 54321
    }
  ) {
    id
    name
  }
}
```
```json JSON
{
  "data": {
    "create_view": {
      "id": "9876543210",
      "name": "My app view"
    }
  },
  "extensions": {
    "request_id": "YOUR_REQUEST_ID"
  }
}
```

### Arguments

<Table align={["left","left","left","left"]}>
  <thead>
    <tr>
      <th>
        Argument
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
        board_id
      </td>

      <td>
        `ID!`
      </td>

      <td>
        The board's unique identifier.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        conditional_formatting_settings
      </td>

      <td>
        [`[ConditionalFormattingConditionInput!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#conditionalformattingconditioninput)
      </td>

      <td>
        Conditional formatting rules that highlight rows or cells based on column values. Replaces all existing conditions on the view; pass an empty array to clear. **Only available in versions `2026-10` and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        context
      </td>

      <td>
        [`ViewContext`](https://developer.monday.com/api-reference/reference/board-views-other-types#viewcontext)
      </td>

      <td>
        The view's entity scope. Currently only `BOARD` (the default). **Only available in versions `2026-10` and later.**
      </td>

      <td>
        `BOARD`
      </td>
    </tr>

    <tr>
      <td>
        filter
      </td>

      <td>
        [`ItemsQueryGroup`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsquerygroup) (pre `2027-04`)  
        [`ItemsQueryFilterInput`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryfilterinput) (`2027-04` or later)
      </td>

      <td>
        The view's filters.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter_user_id
      </td>

      <td>
        `ID`
      </td>

      <td>
        The user ID to filter by.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter_team_id
      </td>

      <td>
        `ID`
      </td>

      <td>
        The team ID to filter by.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        is_pinned
      </td>

      <td>
        `Boolean`
      </td>

      <td>
        Pins the view for all board members. Requires board owner or admin. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        name
      </td>

      <td>
        `String`
      </td>

      <td>
        The view's name.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        settings
      </td>

      <td>
        `JSON`
      </td>

      <td>
        The view's type-specific configuration settings. Query [`get_view_schema_by_type`](https://developer.monday.com/api-reference/reference/get-view-schema-by-type) to see available properties.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        sort
      </td>

      <td>
        [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)
      </td>

      <td>
        The view's sort order.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        subitems_sort
      </td>

      <td>
        [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)
      </td>

      <td>
        The sort order applied to subitems, specified by subitem columns. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        tags
      </td>

      <td>
        `[String!]`
      </td>

      <td>
        The view's tags.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        type
      </td>

      <td>
        `ViewKind!`
      </td>

      <td>
        The type of view to create.
      </td>

      <td>
        `APP`  
        `DASHBOARD`  
        `FORM`  
        `TABLE`
      </td>
    </tr>
  </tbody>
</Table>

## Create view table

Creates a new table board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

```graphql GraphQL
mutation {
  create_view_table(
    board_id: 1234567890
    name: "My new table view"
  ) {
    id
    name
  }
} 
```
```json JSON
{
  "data": {
    "create_view_table": {
      "id": "9876543210",
      "name": "My new table view"
    }
  },
  "extensions": {
    "request_id": "YOUR_REQUEST_ID"
  }
}
```

### Arguments

| Argument                          | Type                                                                                                                                                                                                                                                                                        | Description                                                                                                                                                                                                             |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| board\_id                         | `ID!`                                                                                                                                                                                                                                                                                       | The board's unique identifier.                                                                                                                                                                                          |
| conditional\_formatting\_settings | [`[ConditionalFormattingConditionInput!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#conditionalformattingconditioninput)                                                                                                                                | Conditional formatting rules that highlight rows or cells based on column values. Replaces all existing conditions on the table view; pass an empty array to clear. **Only available in versions `2026-10` and later.** |
| context                           | [`ViewContext`](https://developer.monday.com/api-reference/reference/board-views-other-types#viewcontext)                                                                                                                                                                                   | The table view's entity scope. Currently only `BOARD` (the default). **Only available in versions `2026-10` and later.**                                                                                                |
| filter                            | [`ItemsQueryGroup`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsquerygroup) (pre `2027-04`) <br /> [`ItemsQueryFilterInput`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryfilterinput) (`2027-04` or later) | The table view's filters.                                                                                                                                                                                               |
| filter\_user\_id                  | `ID`                                                                                                                                                                                                                                                                                        | The user ID to filter by.                                                                                                                                                                                               |
| filter\_team\_id                  | `ID`                                                                                                                                                                                                                                                                                        | The team ID to filter by.                                                                                                                                                                                               |
| is\_pinned                        | `Boolean`                                                                                                                                                                                                                                                                                   | Pins the table view for all board members. Requires board owner or admin. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**              |
| name                              | `String`                                                                                                                                                                                                                                                                                    | The table view's name.                                                                                                                                                                                                  |
| settings                          | [`TableViewSettingsInput`](https://developer.monday.com/api-reference/reference/board-views-other-types#tableviewsettingsinput)                                                                                                                                                             | The table view's configuration settings.                                                                                                                                                                                |
| sort                              | [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)                                                                                                                                                                    | The table view's sort order.                                                                                                                                                                                            |
| subitems\_sort                    | [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)                                                                                                                                                                    | The sort order applied to subitems, specified by subitem columns. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**                      |
| tags                              | `[String!]`                                                                                                                                                                                                                                                                                 | The table view's tags.                                                                                                                                                                                                  |

## Update view

Updates a board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

```graphql GraphQL
mutation {
  update_view(
    board_id: 1234567890
    view_id: 54321
    sort: {
      column_id: "name"
      direction: asc
    }
    type:TABLE
  ) {
    id
    sort
  }
}
```
```json JSON
{
  "data": {
    "update_view": {
      "id": "54321",
      "sort": [
        {
          "column_id": "name",
          "direction": "ASC"
        }
      ]
    }
  },
  "extensions": {
    "request_id": "YOUR_REQUEST_ID"
  }
}
```

### Arguments

<Table align={["left","left","left","left"]}>
  <thead>
    <tr>
      <th>
        Argument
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
        board_id
      </td>

      <td>
        `ID!`
      </td>

      <td>
        The board's unique identifier.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        conditional_formatting_settings
      </td>

      <td>
        [`[ConditionalFormattingConditionInput!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#conditionalformattingconditioninput)
      </td>

      <td>
        Conditional formatting rules that highlight rows or cells based on column values. Replaces all existing conditions on the view; pass an empty array to clear. **Only available in versions `2026-10` and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        context
      </td>

      <td>
        [`ViewContext`](https://developer.monday.com/api-reference/reference/board-views-other-types#viewcontext)
      </td>

      <td>
        The view's entity scope. Currently only `BOARD` (the default). **Only available in versions `2026-10` and later.**
      </td>

      <td>
        `BOARD`
      </td>
    </tr>

    <tr>
      <td>
        filter
      </td>

      <td>
        [`ItemsQueryGroup`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsquerygroup) (pre `2027-04`)  
        [`ItemsQueryFilterInput`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryfilterinput) (`2027-04` or later)
      </td>

      <td>
        The view's filters.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter_user_id
      </td>

      <td>
        `ID`
      </td>

      <td>
        The user ID to filter by.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        filter_team_id
      </td>

      <td>
        `ID`
      </td>

      <td>
        The team ID to filter by.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        is_pinned
      </td>

      <td>
        `Boolean`
      </td>

      <td>
        Pins or unpins the view for all board members. Requires board owner or admin. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        name
      </td>

      <td>
        `String`
      </td>

      <td>
        The view's name.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        settings
      </td>

      <td>
        `JSON`
      </td>

      <td>
        The view's type-specific configuration settings. Query [`get_view_schema_by_type`](https://developer.monday.com/api-reference/reference/get-view-schema-by-type) to see available properties.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        sort
      </td>

      <td>
        [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)
      </td>

      <td>
        The view's sort order.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        subitems_sort
      </td>

      <td>
        [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)
      </td>

      <td>
        The sort order applied to subitems, specified by subitem columns. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        tags
      </td>

      <td>
        `[String!]`
      </td>

      <td>
        The view's tags.
      </td>

      <td>

      </td>
    </tr>

    <tr>
      <td>
        type
      </td>

      <td>
        `ViewKind!`
      </td>

      <td>
        The view's type.
      </td>

      <td>
        `APP`  
        `DASHBOARD`  
        `FORM`  
        `TABLE`
      </td>
    </tr>

    <tr>
      <td>
        view_id
      </td>

      <td>
        `ID!`
      </td>

      <td>
        The view's unique identifier.
      </td>

      <td>

      </td>
    </tr>
  </tbody>
</Table>

## Update view table

Updates a table board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

```graphql GraphQL
mutation {
  update_view_table(
    board_id: 1234567890
    view_id: 54321
    settings: {
      columns:{
        column_properties:{
          column_id:"date",
          visible: false
        }
      }
    }
  ) {
    id
    sort
  }
}
```

### Arguments

| Argument                          | Type                                                                                                                                                                                                                                                                                        | Description                                                                                                                                                                                                             |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| board\_id                         | `ID!`                                                                                                                                                                                                                                                                                       | The board's unique identifier.                                                                                                                                                                                          |
| conditional\_formatting\_settings | [`[ConditionalFormattingConditionInput!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#conditionalformattingconditioninput)                                                                                                                                | Conditional formatting rules that highlight rows or cells based on column values. Replaces all existing conditions on the table view; pass an empty array to clear. **Only available in versions `2026-10` and later.** |
| context                           | [`ViewContext`](https://developer.monday.com/api-reference/reference/board-views-other-types#viewcontext)                                                                                                                                                                                   | The table view's entity scope. Currently only `BOARD` (the default). **Only available in versions `2026-10` and later.**                                                                                                |
| filter                            | [`ItemsQueryGroup`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsquerygroup) (pre `2027-04`) <br /> [`ItemsQueryFilterInput`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryfilterinput) (`2027-04` or later) | The table view's filters.                                                                                                                                                                                               |
| filter\_user\_id                  | `ID`                                                                                                                                                                                                                                                                                        | The user ID to filter by.                                                                                                                                                                                               |
| filter\_team\_id                  | `ID`                                                                                                                                                                                                                                                                                        | The team ID to filter by.                                                                                                                                                                                               |
| is\_pinned                        | `Boolean`                                                                                                                                                                                                                                                                                   | Pins or unpins the table view for all board members. Requires board owner or admin. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**    |
| name                              | `String`                                                                                                                                                                                                                                                                                    | The table view's name.                                                                                                                                                                                                  |
| settings                          | [`TableViewSettingsInput`](https://developer.monday.com/api-reference/reference/board-views-other-types#tableviewsettingsinput)                                                                                                                                                             | The table view's configuration settings.                                                                                                                                                                                |
| sort                              | [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)                                                                                                                                                                    | The table view's sort order.                                                                                                                                                                                            |
| subitems\_sort                    | [`[ItemsQueryOrderBy!]`](https://developer.monday.com/api-reference/reference/board-views-other-types#itemsqueryorderby)                                                                                                                                                                    | The sort order applied to subitems, specified by subitem columns. **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later.**                      |
| tags                              | `[String!]`                                                                                                                                                                                                                                                                                 | The table view's tags.                                                                                                                                                                                                  |
| view\_id                          | `ID!`                                                                                                                                                                                                                                                                                       | The view's unique identifier.                                                                                                                                                                                           |

## Delete view

Deletes a board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

```graphql GraphQL
mutation {
  delete_view(
    board_id: 1234567890
    view_id: 54321
  ) {
    name
  }
}
```
```json JSON
{
  "data": {
    "delete_view": {
      "name": "Deleted Form"
    }
  },
  "extensions": {
    "request_id": "YOUR_REQUEST_ID"
  }
}
```

### Arguments

| Argument  | Type  | Description                    |
| :-------- | :---- | :----------------------------- |
| board\_id | `ID!` | The board's unique identifier. |
| view\_id  | `ID!` | The view's unique identifier.  |

## Duplicate view

Duplicates an existing board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

<Callout icon="🚧" theme="warn">
  **Only available in API versions `2026-10` and later**
</Callout>

```graphql GraphQL
mutation {
  duplicate_view(
    board_id: 1234567890
    view_id: 54321
  ) {
    id
    name
  }
}
```
```javascript JavaScript
import { ApiClient } from "@mondaydotcomorg/api";
const mondayApiClient = new ApiClient({ token: myToken });
const query = `mutation ($board: ID!, $view: ID!) { duplicate_view(board_id: $board, view_id: $view) { id name }}`
const variables = {
  board: 1234567890,
  view: 54321
}
const response = await mondayApiClient.request(query, variables);
```

### Arguments

| Argument  | Type  | Description                                     |
| :-------- | :---- | :---------------------------------------------- |
| board\_id | `ID!` | The board's unique identifier.                  |
| view\_id  | `ID!` | The unique identifier of the view to duplicate. |

## Restore view

Restores a previously deleted board view. Returns [`BoardView`](https://developer.monday.com/api-reference/reference/board-views#fields).

* **Required scope: `boards:update` or `boards:write`**

<Callout icon="🚧" theme="warn">
  **Only available in API versions `2026-10` and later**
</Callout>

```graphql GraphQL
mutation {
  restore_view(
    board_id: 1234567890
    view_id: 54321
  ) {
    id
    name
  }
}
```
```javascript JavaScript
import { ApiClient } from "@mondaydotcomorg/api";
const mondayApiClient = new ApiClient({ token: myToken });
const query = `mutation ($board: ID!, $view: ID!) { restore_view(board_id: $board, view_id: $view) { id name }}`
const variables = {
  board: 1234567890,
  view: 54321
}
const response = await mondayApiClient.request(query, variables);
```

### Arguments

| Argument  | Type  | Description                                           |
| :-------- | :---- | :---------------------------------------------------- |
| board\_id | `ID!` | The board's unique identifier.                        |
| view\_id  | `ID!` | The unique identifier of the deleted view to restore. |

## Update view restriction type

* **Required scope: `boards:read`**

Sets who can see or customize a board view. Returns an object with a `changed` field.

<Callout icon="🚧" theme="warn">
  **Only available in API versions `2027-01` and later**
</Callout>

```graphql GraphQL
mutation {
  update_view_restriction_type(
    board_id: 1234567890
    view_id: 54321
    rule_type: SEE
    restriction_type: ONLY_ME
  ) {
    changed
  }
}
```
```json JSON
{
  "data": {
    "update_view_restriction_type": {
      "changed": true
    }
  },
  "extensions": {
    "request_id": "YOUR_REQUEST_ID"
  }
}
```

### Arguments

| Argument          | Type                   | Description                                                                                                                                                                                                                          |
| :---------------- | :--------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| board\_id         | `ID!`                  | The unique identifier of the board the view belongs to.                                                                                                                                                                              |
| view\_id          | `ID!`                  | The view's unique identifier.                                                                                                                                                                                                        |
| rule\_type        | `ViewRuleType!`        | Which rule to change: who can see, or who can customize, the view.<br />Supported values: `SEE` (who can see the view) and `CUSTOMIZE` (who can customize the view).                                                                 |
| restriction\_type | `ViewRestrictionType!` | Who the rule applies to.<br />Supported values: `EVERYONE` (everyone with access to the board, the default), `ONLY_ME` (only the view creator) and `SPECIFIC_MEMBERS` (the selected members, users and teams, and the view creator). |

### Fields

| Field   | Type      | Description                                                                                      |
| :------ | :-------- | :----------------------------------------------------------------------------------------------- |
| changed | `Boolean` | Whether the restriction type was changed. Returns `false` if it already had the requested value. |

## Update view restriction permittee

Adds or removes a user or team from a view rule that is set to specific members. Returns [`UpdateViewRestrictionPermitteeResult`](https://developer.monday.com/api-reference/reference/board-views-other-types#updateviewrestrictionpermitteeresult).

* **Required scope: `boards:read`**

<Callout icon="🚧" theme="warn">
  **Only available in API versions [`2027-01`](https://developer.monday.com/api-reference/docs/release-notes#2027-01) and later**
</Callout>

```graphql GraphQL
mutation {
  update_view_restriction_permittee(
    board_id: 1234567890
    view_id: 54321
    rule_type: SEE
    permittee_type: USER
    permittee_id: 9876543
    action: ADD
  ) {
    changed
  }
}
```

### Arguments

| Argument        | Type                                                                                                                       | Description                                                                                             |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| board\_id       | `ID!`                                                                                                                      | The id of the board the view belongs to.                                                                |
| view\_id        | `ID!`                                                                                                                      | The id of the view.                                                                                     |
| rule\_type      | `ViewRuleType!`                                                                                                            | Which rule to change: who can see, or who can customize, the view. Possible values: `SEE`, `CUSTOMIZE`. |
| permittee\_type | [`ViewPermitteeType!`](https://developer.monday.com/api-reference/reference/board-views-other-types#viewpermitteetype)     | Whether the permittee is a user or a team.                                                              |
| permittee\_id   | `ID!`                                                                                                                      | The id of the user or team.                                                                             |
| action          | [`ViewPermitteeAction!`](https://developer.monday.com/api-reference/reference/board-views-other-types#viewpermitteeaction) | Whether to add or remove the user or team.                                                              |
