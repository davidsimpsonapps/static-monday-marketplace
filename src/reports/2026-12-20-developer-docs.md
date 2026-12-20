---
title: "monday code allowlist with no destinations now blocks only external traffic"
date: 2026-12-20
topic: developer-docs
lede: "The monday code networking docs now clarify that an active allowlist with no destinations blocks only external outbound traffic. Communication with monday.com APIs and monday code resources stays available automatically."
---

The [outbound communication page](https://developer.monday.com/apps/docs/manage-your-apps-outbound-communication) previously said all outbound communication is blocked in that case. It now says "external" outbound communication is blocked, and that apps do not need to add monday.com APIs or monday code resources to the allowlist.

The description of the network allowlist feature was updated the same way: blocking all outbound connections now reads as blocking all external outbound connections. The limit of 11 destinations is unchanged.
