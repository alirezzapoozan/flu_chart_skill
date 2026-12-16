# Flu flowchart skills · اسکیل‌های فلوچارت فلو

Skills that turn a description into a flowchart in **[flu.pzorion.ir](https://flu.pzorion.ir)**, a
Persian/English flowchart editor. They use everything the editor understands: 21 shapes, frames
(subgraphs), colours, line styles and flowing lines («جریان متحرک»).

| Folder | For | What it does |
|---|---|---|
| [`claude-ai/flu-flowchart-chat`](claude-ai/flu-flowchart-chat) | claude.ai (web, desktop, mobile) | Writes the Mermaid code and returns a link that opens the chart ready-made |
| [`chatgpt`](chatgpt) | ChatGPT (a custom GPT or a Project) | The same, as GPT instructions plus knowledge files |
| [`claude-code/flu-flowchart`](claude-code/flu-flowchart) | Claude Code on the flu server | Checks the code with the editor's own parser, publishes a saved online chart, and renders PNG, SVG or PDF |

Ready-to-upload packages are in [`dist/`](dist):
- `flu-flowchart-chat.zip` for claude.ai: Settings → Capabilities → Skills → Upload skill.
- `flu-chatgpt.zip` for ChatGPT.

Step-by-step setup in Persian: [INSTALL-fa.md](INSTALL-fa.md).

## How the link works

`make_link.py` packs the Mermaid code into the link's `#fragment`:

```
https://flu.pzorion.ir/#mmdz=<base64url(raw deflate(code))>
```

The fragment never reaches a server. The browser decodes it and builds the chart.

The editor also opens:
- `#mmd=<base64url(code)>`;
- mermaid.live state links: take a mermaid.live link and replace `mermaid.live/edit` with
  `flu.pzorion.ir/`.

Pasting Mermaid code on the page (Ctrl+V) builds the chart too.

## The syntax the editor reads

See [`reference.md`](claude-ai/flu-flowchart-chat/reference.md). It is the exact list. Anything else
is skipped, or drawn as a plain rectangle.
