---
title: "Board views API adds subitems_sort argument for table views in version 2027-01"
date: 2026-12-08
topic: developer-docs
lede: "The board views reference documents a new `subitems_sort` argument for table views. It sets the sort order of subitems by subitem columns and is only available in API versions `2027-01` and later."
---

The argument takes a list of `ItemsQueryOrderBy` and appears in the table view settings of the create view mutation and of the update view mutation, as documented on the [board views reference](https://developer.monday.com/api-reference/reference/board-views).

The existing `sort` argument still sets the table view's sort order. `subitems_sort` is separate and applies to subitems only.
