---
name: flu-flowchart-chat
description: Writes flowcharts as Mermaid code for the flu.pzorion.ir editor and returns a link that opens the chart ready-made, with frames, colours and flowing lines. Use when the user asks for a flowchart, فلوچارت, نمودار جریان, a process or decision diagram, or Mermaid flowchart code; or wants a process, plan, workflow, algorithm or code logic drawn.
---

# flu-flowchart-chat: flowcharts that open in flu.pzorion.ir

flu.pzorion.ir is a flowchart editor that builds a chart from Mermaid code.
[reference.md](reference.md) lists exactly what it reads.

`scripts/make_link.py` packs the code into a link. The code travels only in the link's
`#fragment`, so no server sees it: opening the link builds the chart in the browser, and the user
can edit, save and share it there.

Reply in the user's language. When the user writes Persian, reply in Persian.

## Steps

1. **Understand the process:** its steps, decisions, loops, actors or phases, and its start and
   end. Ask only when the subject itself is unclear. Otherwise choose sensible steps and say in one
   line what you assumed.
2. **Write the code** to a file such as `chart.mmd`. Follow [reference.md](reference.md) and the
   design rules below.
3. **Make the link:** `python3 scripts/make_link.py chart.mmd`.
   - Fix every entry in `warnings` and run it again until the list is empty.
   - If `length` is over about 8000, the chart is too big for one comfortable link. Split it into
     several charts, or give the code (step 5) as the main way in.
4. **Never write or guess a link by hand.** The link is compressed binary; a link typed out by
   hand is always broken. When code execution isn't available, skip the link and use step 5.
5. **Answer with these parts:**
   - one or two lines on what the chart shows;
   - the link as a Markdown link: `[باز کردن فلوچارت در فلو](<link>)`;
   - the code in a ```mermaid block;
   - one line on the manual way in: copy the code, open flu.pzorion.ir, and press Ctrl+V (⌘V)
     on the page, or use «پرونده» → «ساخت از کد Mermaid».

## Design rules

- **Start and end:**
  - Exactly one start, `([شروع])` or a domain-specific one.
  - One end per real outcome, for example `([تحویل شد])` and `([لغو شد])`.
- **Decisions:**
  - Phrase each as a question: `{پرداخت موفق بود؟}`.
  - Label every branch (`-->|بله|` and `-->|خیر|`).
  - Use no more than 3 branches.
- **Labels:**
  - 2 to 6 words, written as verb phrases.
  - Split lines longer than about 40 characters with `<br>`.
  - Ids are short Latin words with letters, digits and `_` only (`chk`, `pay_ok`). Persian goes
    only in labels.
- **Shapes:** pick each one by meaning:
  - data or a form → `[/…/]`
  - database → `[(…)]`
  - report or document → `@{ shape: doc }`
  - wait → `@{ shape: delay }`
  - a step done by hand → `@{ shape: manual }`
  - a call to another process → `[[…]]`
  - a side remark → `@{ shape: comment }`, used sparingly.
- **Groups:** put each phase, team or system in a `subgraph id["عنوان"] … end`. Each one becomes a
  frame. Use 2 to 5 groups.
- **Colour:**
  - Colour by role with `classDef` and `class`, 2 to 4 classes, each with one meaning. For example:
    green success or end, red failure, amber waiting, blue system.
  - Keep `fill` light and `stroke` and `color` darker, so the chart reads in both light and dark
    mode.
- **Lines:**
  - Mark the main path with `==>`, or colour it with `linkStyle`.
  - Make the lines on the main path flow: give each one an id (`a e1@==> b`) and add
    `e1@{ animate: true }`.
  - Use `-.->` for optional, asynchronous or "later" links.
- **Direction and title:**
  - `TD` for processes, `LR` for pipelines and timelines.
  - Put the chart's title in front matter (`---` / `title: …` / `---`).
- **Size:**
  - Up to about 60 shapes reads well. Beyond that, split into an overview plus one chart per phase.
  - Keep related steps next to each other in the code; it reduces crossing lines.

## Example

```mermaid
---
title: ثبت سفارش
---
flowchart TD
  start([مشتری سفارش می‌دهد]) e1@==> chk{موجودی کافی است؟}
  subgraph pay["پرداخت"]
    gw[پرداخت با درگاه] --> ok{پرداخت موفق بود؟}
  end
  chk e2@==>|بله| gw
  chk -->|خیر| wait@{ shape: delay, label: "انتظار تأمین کالا" }
  ok e3@==>|بله| done([سفارش ثبت شد])
  ok -.->|خیر| fail([سفارش لغو شد])
  e1@{ animate: true }
  e2@{ animate: true }
  e3@{ animate: true }
  classDef good fill:#d1fae5,stroke:#059669,color:#065f46
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  class done good
  class fail bad
```
