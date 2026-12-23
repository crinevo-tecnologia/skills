---
name: create-listing-neutral
description: The request does not name the skill, so the run without the plugin is a fair baseline of the same task.
tags: [create, listing, baseline, en]
runs: 2
max_turns: 15
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Write the HTML with Tailwind CSS v4 classes for the "Invoices" listing page of a new admin web app: page title with a
create action, search, a status filter, a table (number, client, status, due date, amount, actions) and pagination.
The app has no design yet: if a design system skill is available in this session, follow it. Include the loading,
empty and no-results states. Answer with the code in your reply; there is no project on disk.
