# Blog draft: "I resurrected teletext with Kiro, and made the ghosts mean something"

> Draft only. The Kiroween blog bonus rewards your own experience, so rewrite this in your voice and replace
> every **[you]** with something that really happened. Publish on a third-party platform (dev.to, Medium,
> Hashnode) during the submission period and say it was written for Kiroween 2026.

This post is part of my Kiroween 2026 entry, GhostText, in the Resurrection category.

## The problem
The median mobile home page now weighs about 2.5 MB. **[you: one sentence about when a weak connection let you down.]**
Teletext solved the same problem in 1974 with 40 columns, 24 rows and eight colours.

## The idea
GhostText is teletext in the browser: three-digit page numbers, coloured keys, every page under 2 KB, offline
after one visit. The Halloween twist had to be useful, so the haunting is a freshness gauge: the older the
data, the stronger the ghost image. LIVE data is crisp. A day-old cache rolls like a weak broadcast.

## Building it with Kiro
- **Specs first.** Six specs, each with EARS requirements and numbered properties. **[you: the moment a spec
  changed your plan, e.g. the 21-row discovery.]**
- **Properties as the test list.** 18 fast-check properties. My favourite: "LIVE is never shown for data older
  than 10 minutes", which came from finding exactly that bug.
- **Hooks as guardrails.** A PreToolUse hook scans staged files before the agent can `git commit`.
  **[you: did it ever block something?]**
- **The Ghost Ledger.** The app reads its own specs. Page 810 shows each requirement with its task, test and
  commit, and an MCP server lets Kiro ask the same questions in chat.

## What went wrong
Windows Smart App Control blocked native binaries, including Kiro's terminal. **[you: how you worked around it,
and what you would do differently.]**

## What I would tell another builder
**[you: two or three lessons in your own words.]**

Repo: **[link]** · Live: **[link]** · Video: **[link]**
