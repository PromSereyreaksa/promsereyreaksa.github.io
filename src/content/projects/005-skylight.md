---
order: 0.5
slug: skylight
title: Skylight
summary: A lightweight, native dynamic island for the top of your Windows, macOS, or Linux desktop.
role: Core Contributor, COPPSARY
timeline: DECEMBER 2026 - PRESENT
year: "2026"
outcome: "Helped build an open-source desktop island that brings music, AI tool usage, alerts, and everyday tools into one bar, and reached #3 Product of the Day on Product Hunt."
image: /projects/skylight.jpg
challenge: Music controls, AI usage limits, build results, reminders, and system alerts live in separate apps and windows, so checking any of them means breaking focus.
solution: Built a native island in Rust that shows what matters at a glance, opens when you point at it, and stays out of the way of your windows.
impact:
  - "#3 Product of the Day on Product Hunt"
  - Runs on Windows, macOS, and Linux
  - About 5 MB of memory at rest on Windows
github: https://github.com/COPPSARY/skylight
secondaryLink: https://www.producthunt.com/products/skylight-5
secondaryLabel: Product Hunt
stack:
  - Rust
  - Windows
  - macOS
  - Linux
link: https://coppsary.github.io/skylight.website
---

## Overview

Skylight is an open-source island for the top of the desktop. One bar shows your music with a live waveform and your AI usage limits, then opens for the rest when you point at it.

## Problem

Small checks add up: switching songs, seeing whether a build passed, answering an AI tool's permission request, or finding something you copied. Each one usually means leaving the window you are working in.

## Approach

Skylight is written in Rust to stay small and native on each system. I worked on features across the app, including:

- themes, the settings window, alerts, and synced lyrics
- the calendar, task reminders, and clipboard cards
- showing AI tool activity and permission requests on the bar
- bringing the file shelf to Linux and macOS
- lower processor use at rest

## Result

Skylight runs on Windows, macOS, and Linux, uses about 5 MB of memory at rest on Windows, and was #3 Product of the Day on Product Hunt. It is MIT licensed, and anyone can extend it with plugins.
