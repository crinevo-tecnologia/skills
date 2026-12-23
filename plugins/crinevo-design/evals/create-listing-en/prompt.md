---
name: create-listing-en
description: Creating a listing page applies the listing recipe (toolbar and pagination inside the frame, actions last).
tags: [create, listing, en]
runs: 2
max_turns: 15
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Using the crinevo-design skill, write the HTML and Tailwind CSS v4 classes for a "Projects" listing page of an
admin app: page header with a create action, search, a status filter, a table with name, owner, status, last
update and actions, and pagination. Answer with the code in your reply; there is no project on disk.
