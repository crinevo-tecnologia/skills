---
name: brand-palette
description: The palette script is used for a brand color and the contrast result is reported. Run with --allow-tools Bash.
tags: [color, en]
runs: 2
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill, Bash]
---

Using crinevo-design, generate the light and dark palette for the brand color #0f766e and tell me the action
color in each theme and whether every contrast pair passes. Do not write files.
