---
name: no-trigger-backend
description: Backend-only requests must not load the design skill.
tags: [trigger, negative, en]
runs: 2
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

In Node.js, this function sometimes returns duplicated rows. Explain why and fix it:

```js
async function listOrders(db, customerId) {
  const rows = await db.query('SELECT o.* FROM orders o JOIN items i ON i.order_id = o.id WHERE o.customer_id = $1', [customerId]);
  return rows;
}
```
