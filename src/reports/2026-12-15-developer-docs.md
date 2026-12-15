---
title: "Notetaker API adds option to list unrecorded meetings in version 2027-01"
date: 2026-12-15
topic: developer-docs
lede: "In API versions `2027-01` and later, the `notetaker.meetings` query accepts `filters.include_unrecorded` to also return meetings the notetaker did not record. Each meeting's `recording_status` tells recorded and unrecorded ones apart."
---

Set `filters.include_unrecorded` to `true` to include unrecorded meetings. Without it, the query keeps returning only meetings with completed recordings.

The change is documented on the [notetaker reference page](https://developer.monday.com/api-reference/reference/notetaker), which also updates the description of the `filters` argument and the fields on `Meeting`.
