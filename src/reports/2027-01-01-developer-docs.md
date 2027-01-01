---
title: "`update_app` creates a new draft when latest version is live; favorites scopes documented"
date: 2027-01-01
topic: developer-docs
lede: "The docs now state that the `update_app` mutation creates and updates a new draft version if the app's latest version is live, unless `collaborators` is the only field in `input`. Required scopes for favorites are also documented."
---

### App updates

The [`update_app` mutation](https://developer.monday.com/api-reference/reference/app) description now includes the draft behavior. The same note was added to [`UpdateAppInput` and `UpdateAppInputV2`](https://developer.monday.com/api-reference/reference/app-other-types). `UpdateAppInputV2` applies in API version `2027-01` and later.

### Favorites scopes

The [favorites reference](https://developer.monday.com/api-reference/reference/favorites) now lists `favorites:read` as the required scope for getting favorites, and `favorites:write` for the favorites mutations.
