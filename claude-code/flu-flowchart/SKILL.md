---
name: flu-flowchart
description: Builds a flowchart for the owner's editor flu.pzorion.ir from Mermaid code. It uses everything the editor reads (21 shapes, subgraph frames, colours, line styles, flowing lines), checks the code with the editor's own parser, and returns a ready link, plus a PNG, SVG or PDF if wanted. Use when the user asks for a flowchart, فلوچارت, نمودار جریان, a process or decision diagram, or Mermaid flowchart code; or wants a process, plan, workflow, algorithm or code logic drawn; or says /flu-flowchart.
---

# flu-flowchart: Mermaid flowcharts on flu.pzorion.ir

The editor's Mermaid importer lives in `/opt/pzorion-flow/frontend/src/lib/mermaid.ts`. The scripts
here bundle that same file, so whatever `check` accepts opens the same way in the editor. That holds
whether the code is published from here or pasted into «ساخت از کد Mermaid».

Everything the user reads is in Persian. Code, commands and paths stay as they are.

## Steps

1. **Understand the process.** Work out the steps, decisions, loops, actors or phases, and the
   start and end. Ask only when the subject itself is unclear. Otherwise choose sensible steps and
   say in one line what you assumed.
2. **Write the code** to a file in the session scratchpad, for example `<scratchpad>/<name>.mmd`.
   Follow [reference.md](reference.md), the exact syntax the editor reads, and the design rules
   below.
3. **Check it:**
   `~/.claude/skills/flu-flowchart/scripts/flu.sh check <file>`
   - Fix every entry in `problemLines` until the result shows `"ok": true`.
   - Read the `hints` too: unknown shape names, long labels, shapes with no line, or too many
     shapes.
   - Confirm that `byShape`, `frames` and `flowingLines` match what you meant.
4. **Publish it.** This does the same as «ذخیره و اشتراک»:
   `~/.claude/skills/flu-flowchart/scripts/flu.sh publish <file> [--title "عنوان"]`
   It prints `view` (read-only) and `edit` links. Without `--title`, the front-matter `title:` is
   used.
5. **Image, only if the user wants one** or the chart is going somewhere without a browser:
   `python3 ~/.claude/skills/flu-flowchart/scripts/render.py <view-link> <out.png|out.svg|out.pdf> [--transparent] [--dark]`
   This runs the editor's own «دانلود», so the file is exactly what the editor exports. Send it
   with SendUserFile.
6. **Hand over, in Persian:**
   - one or two lines on what the chart shows;
   - the edit link;
   - the view link;
   - the `.mmd` path;
   - the code in a ```mermaid block, so it can be pasted into «ساخت از کد Mermaid» or used
     elsewhere.

   The user can keep editing on the page, and with the edit link every change is saved online.

When the user wants only the code (no link), stop after step 3 and give the code and the check
result. `flu.sh json <file> <out.json>` writes the editor's own file (File → Open) without
publishing.

## Design rules

- **Start and end:**
  - Exactly one start, `([شروع])` or a domain-specific one such as `([ثبت سفارش])`.
  - One end per real outcome, for example `([تحویل شد])` and `([لغو شد])`.
- **Decisions:**
  - Phrase each as a question: `{پرداخت موفق بود؟}`.
  - Label every branch (`-->|بله|` and `-->|خیر|`).
  - Use no more than 3 branches.
- **Labels:**
  - 2 to 6 words, written as verb phrases («بررسی موجودی», not «موجودی»).
  - Split lines longer than about 40 characters with `<br>`.
  - Use Latin ids (`chk`, `pay_ok`) and put Persian only in labels.
- **Shapes:** pick each one by meaning, using the reference table:
  - data or a form → `[/…/]`
  - database → `[(…)]`
  - document or report → `@{ shape: doc }`
  - wait or delay → `@{ shape: delay }`
  - a step done by hand → `@{ shape: manual }`
  - a call to another process → `[[…]]`
  - a side remark → `@{ shape: comment }` (a yellow note); use these sparingly.
- **Groups:** put each phase, team or system in a `subgraph` with a clear title. They become frames.
  Use 2 to 5 groups, not one per shape.
- **Colour:**
  - Colour by role with `classDef`, 2 to 4 classes, each with one meaning. For example: green
    success or end, red failure, amber waiting, blue system.
  - Keep `fill` light and `stroke` and `color` darker, so it reads in both light and dark mode.
- **Lines:**
  - Mark the main (happy) path with `==>` or a coloured `linkStyle`.
  - Make the lines on the main path flow (the owner likes this): give them ids and add
    `@{ animate: true }`, or use an edge class with `animation:fast`.
  - Use `-.->` for optional, asynchronous or "later" links.
  - For loops, a line back to an earlier step is fine; the editor routes it around the side.
- **Direction:**
  - `TD` for processes with steps and decisions.
  - `LR` for pipelines, timelines and short wide flows.
  - In an RTL Persian context `LR` still reads well; use `RL` only if asked.
- **Size:**
  - Up to about 60 shapes reads well. Beyond that, split into several charts, for example an
    overview plus one chart per phase, and link them with `@{ shape: off-page }`.
  - The editor separates crowded lines and adds bridges where they cross, but fewer crossings is
    still better. Order the definitions so related steps sit next to each other.

## Notes

- **Links and the edit key:**
  - The **edit link** carries the edit key, which is a secret: anyone who has it can change the
    chart. Give it only to the user, in this reply, and never put it in files, commits or other
    services.
  - The **view link** is read-only.
- **Storage:**
  - Charts are stored in the editor's own database on this server.
  - A limit of 60 new charts per IP per day applies.
  - To delete a test chart: `curl -X DELETE -H "X-Edit-Key: <key>" https://flu.pzorion.ir/api/d/<id>`.
- **Other diagram types:** only flowcharts are supported. Do not use this skill for sequence, gantt,
  class or ER diagrams; tell the user the editor draws only flowcharts.
- **When `check` fails** because the editor's source moved or the bundle won't build, read the
  error. `flu.sh` rebuilds the bundle in `scripts/.build/` whenever `cli.ts` or the editor's source
  is newer than it.
