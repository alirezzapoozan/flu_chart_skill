# What flu.pzorion.ir reads: Mermaid flowchart syntax

Code that follows this page opens in the flu editor exactly as written: every shape, frame, colour
and flowing line. Anything outside it is skipped, or drawn as a plain rectangle.

## Header

```
---
title: عنوان فلوچارت          ← optional; becomes the chart's title
---
flowchart TD                   ← TD/TB top→down · LR left→right · RL right→left · BT bottom→up
```

`graph` works the same as `flowchart`. One direction applies to the whole chart: `direction` inside a
subgraph is ignored.

## Ids and labels

- **Ids:** letters, digits and `_` only (Latin is safest: `start`, `step_2`, `chk`). A `-` ends the
  id, so `my-node` breaks the line. Keep ids short and unique. Write the label in brackets.
- **Labels:** Persian is fine. Put a label in quotes when it has `( ) [ ] { } | ; :` in it:
  `a["مرحله (۱)"]`.
  - Line break: `<br>`.
  - A quote inside a label: `#quot;`.
  - `**…**` and the backticks of a markdown string are removed. Bold comes from `font-weight`.
- **Comments:** start with `%%`. **Statements:** one per line, or several separated by `;`.

## Shapes: brackets

| Code | Shape in flu | Use for |
|---|---|---|
| `a([متن])` | شروع / پایان (terminal) | start, end |
| `a[متن]` or `a(متن)` | فرایند (process) | a step |
| `a{متن}` | تصمیم (decision) | a yes/no question |
| `a[/متن/]` `a[\متن\]` `a[/متن\]` `a[\متن/]` | ورودی / خروجی (io) | data in or out |
| `a[[متن]]` | زیرفرایند (subprocess) | a process defined elsewhere |
| `a[(متن)]` | پایگاه داده (database) | database |
| `a{{متن}}` | آماده‌سازی (preparation) | setup or prepare |
| `a((متن))` `a(((متن)))` | اتصال (connector circle) | junction, on-page link, start/end dot |
| `a>متن]` | نمایش (display) | shown on screen |

## Shapes: `@{ shape: … }` (Mermaid 11)

`a@{ shape: doc, label: "گزارش" }`

| Name(s) | Shape in flu |
|---|---|
| `doc`, `document`, `lin-doc`, `tag-doc`, `notch-rect`, `card` | سند (document) |
| `docs`, `documents`, `st-doc` | چند سند (documents) |
| `delay`, `half-rounded-rectangle` | تأخیر (delay) |
| `sl-rect`, `manual-input` | ورودی دستی (manual input) |
| `trap-t`, `manual`, `trap-b`, `inv-trapezoid`, `flipped-triangle` | عملیات دستی (manual operation) |
| `notch-pent`, `loop-limit`, `notched-pentagon` | حد حلقه (loop limit) |
| `off-page` | اتصال برون‌صفحه (off-page) |
| `bow-rect`, `stored-data`, `h-cyl`, `das` | دادهٔ ذخیره‌شده (stored data) |
| `flag`, `display`, `odd`, `curv-trap` | نمایش (display) |
| `cyl`, `db`, `database`, `lin-cyl`, `disk` | پایگاه داده (database) |
| `hex`, `prepare` | آماده‌سازی (preparation) |
| `subproc`, `subprocess`, `fr-rect` | زیرفرایند (subprocess) |
| `diam`, `diamond`, `decision`, `question` | تصمیم (decision) |
| `stadium`, `pill`, `terminal` | شروع / پایان (terminal) |
| `lean-r`, `lean-l`, `lean-right`, `lean-left`, `in-out` | ورودی / خروجی (io) |
| `circle`, `circ`, `sm-circ`, `dbl-circ`, `f-circ`, `fr-circ`, `start`, `stop` | اتصال (connector) |
| `comment`, `brace`, `brace-l`, `brace-r`, `braces`, `note` | یادداشت (sticky note: yellow) |
| `text` | متن (free text, no border) |
| `ellipse` | بیضی (ellipse) |
| `rect`, `rounded`, `proc`, `process`, `event` | فرایند (process) |

Any other name is drawn as a plain rectangle. `check` lists it under hints.

## Lines

| Code | Line |
|---|---|
| `a --> b` | arrow |
| `a --- b` | no arrow |
| `a -.-> b` / `a -.- b` | dashed |
| `a ==> b` / `a === b` | thick (width 3) |
| `a --o b` | ends in a dot |
| `a --x b` | ends in a diamond |
| `a <--> b`, `a o--o b`, `a x--x b` | both ends |
| `a ~~~ b` | invisible: nothing drawn |
| `a -->\|بله\| b` | label (pipe form) |
| `a -- بله --> b`, `a -. شاید .-> b`, `a == حتماً ==> b` | label (text form) |
| `a --> b --> c` | chain |
| `a & b --> c & d` | every pair |
| `a --> grp` | to a subgraph: the line ends at its frame |

## Groups: subgraph → قاب / بخش (frame)

```
subgraph pay["پرداخت"]          ← or: subgraph pay [پرداخت]   or: subgraph پرداخت
  gw{{آماده‌سازی درگاه}} --> ok>پرداخت شد]
  subgraph inner["داخلی"]        ← nesting works
    x --> y
  end
end
```

- A shape belongs to the first subgraph it is mentioned in.
- The layout keeps each group's shapes together and draws a dashed frame around them, with the
  title on top. Moving the frame in the editor moves what's inside.
- An empty subgraph is dropped.

## Colours and text style: shapes

```
classDef ok   fill:#d1fae5,stroke:#059669,color:#065f46,stroke-width:2px
classDef warn fill:#fee2e2,stroke:#dc2626,stroke-dasharray:5 5,font-weight:bold
class reject,cancel warn        ← or inline: reject[رد]:::warn
style done fill:#e0e7ff,font-size:18px,font-style:italic
```

| Property | Effect |
|---|---|
| `fill` | fill colour |
| `stroke` | border colour |
| `color` | text colour |
| `stroke-width` | border width (max 8) |
| `stroke-dasharray` | dashed border (`2 3` or smaller → dotted) |
| `font-weight:bold` | bold |
| `font-style:italic` | italic |
| `font-size` | 8–60 px |

- A `style` line overrides classes.
- A subgraph id can be styled too: the frame takes the colours.
- Other CSS properties are ignored.

## Line style and «جریان متحرک» (moving dashes)

```
a e1@--> b                      ← give the line an id: id@ right before the arrow
e1@{ animate: true }            ← moving dashes flow from a to b
e2@{ curve: linear }            ← path: linear = straight · step/stepBefore/stepAfter = stepped · basis/natural/monotoneX = curved · (default: rounded corners around shapes)
classDef flow stroke:#0f7f74,stroke-width:2.5px,animation:fast
class e3 flow                   ← an edge class: stroke, stroke-width, stroke-dasharray, animation
linkStyle 0 stroke:#2563eb,stroke-width:3px
linkStyle 2,5 stroke:#dc2626
linkStyle default stroke:#64748b
```

- `linkStyle N` counts lines in the order they are written, from 0. In a chain, each link counts;
  `a & b --> c` counts as two lines.
- `linkStyle` and edge classes take `stroke`, `stroke-width` and `stroke-dasharray`. Edge classes
  also take `animation`.

## Ignored (no error, no effect)

`click`, `direction` inside a subgraph, `title`/`accTitle`/`accDescr` lines, `%%{init}%%`
directives, images and icons in `@{ }`, and the `interpolate` part of `linkStyle`.

Anything else the importer cannot read is skipped, and `check` lists it by line number.

## Not supported

Other Mermaid diagram types: sequence, gantt, class, state, ER, pie, mindmap, timeline and the rest.
Only `flowchart`/`graph` is supported.
