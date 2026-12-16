/**
 * flu-flowchart CLI: the flowchart editor's own Mermaid importer (/opt/pzorion-flow), run in Node.
 *
 *   check   <file.mmd>                    what the editor will make of the code, and every line it can't read
 *   publish <file.mmd> [--title T]        save it on flu.pzorion.ir like «ذخیره و اشتراک»; prints the links
 *   json    <file.mmd> <out.json>         the editor's own file (File → Open), without publishing
 *
 * Built and run by flu.sh (esbuild bundles this with the project's source, so it always parses
 * exactly like the live editor).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { NEW_SHAPES, parseMermaid } from '/opt/pzorion-flow/frontend/src/lib/mermaid';
import { DEFAULT_EDGE, cleanEdges, cleanNodes } from '/opt/pzorion-flow/frontend/src/lib/util';
import type { DocFile, FlowEdge, FlowNode } from '/opt/pzorion-flow/frontend/src/types';

const BASE = process.env.FLU_BASE || 'https://flu.pzorion.ir';
const D = { ...DEFAULT_EDGE };

function die(msg: string): never {
  console.error(msg);
  process.exit(2);
}

function load(file?: string) {
  if (!file) die('usage: check|publish|json <file.mmd>');
  return readFileSync(file, 'utf8');
}

/** Lines the importer could not read: each statement parsed on its own, under the same header. */
function problemLines(src: string) {
  const out: { line: number; text: string }[] = [];
  const lines = src.replace(/\r/g, '').split('\n');
  let inFront = false;
  lines.forEach((raw, i) => {
    const t = raw.replace(/%%.*$/, '').trim();
    if (i === 0 && t === '---') return void (inFront = true);
    if (inFront) {
      if (t === '---') inFront = false;
      return;
    }
    if (!t || /^(flowchart|graph)\b/i.test(t) || /^(subgraph\s|end$)/i.test(t)) return;
    if (parseMermaid(`flowchart TD\n${t}`, D).warnings > 0) out.push({ line: i + 1, text: raw.trim() });
  });
  return out;
}

function hints(src: string, nodes: FlowNode[], edges: FlowEdge[]) {
  const h: string[] = [];
  const shapes = [...src.matchAll(/@\{[^}]*\bshape\s*:\s*([\w-]+)/g)].map((m) => m[1].toLowerCase());
  const unknown = [...new Set(shapes.filter((s) => !(s in NEW_SHAPES)))];
  if (unknown.length) h.push(`unknown shape names (drawn as a plain rectangle): ${unknown.join(', ')}`);
  const long = nodes.filter((n) => n.data.shape !== 'frame' && n.data.label.split('\n').some((l) => l.length > 42));
  if (long.length) h.push(`${long.length} label line(s) longer than 42 characters; break them with <br>: ${long.slice(0, 4).map((n) => JSON.stringify(n.data.label.slice(0, 30))).join(', ')}`);
  if (/^\s*click\s/im.test(src)) h.push('click lines are ignored by the editor');
  if (/^\s*direction\s/im.test(src)) h.push('direction inside a subgraph is ignored: the whole chart has one direction');
  if (/@\{[^}]*\b(img|icon)\s*:/.test(src)) h.push('images/icons in @{ } are ignored');
  const ids = [...src.matchAll(/^\s*([A-Za-z][\w]*)-[\w]+[[({]/gm)].map((m) => m[0].trim());
  if (ids.length) h.push(`ids with "-" are not ids (letters, digits and _ only): ${ids.slice(0, 3).join(', ')}`);
  const shapesN = nodes.filter((n) => n.data.shape !== 'frame').length;
  if (shapesN > 80) h.push(`${shapesN} shapes: consider splitting into several charts (more than ~60 gets hard to read)`);
  const lonely = nodes.filter((n) => n.data.shape !== 'frame' && n.data.shape !== 'note' && n.data.shape !== 'text' && !edges.some((e) => e.source === n.id || e.target === n.id));
  if (lonely.length && shapesN > 1) h.push(`${lonely.length} shape(s) with no line: ${lonely.slice(0, 5).map((n) => JSON.stringify(n.data.label)).join(', ')}`);
  return h;
}

function summary(src: string) {
  const r = parseMermaid(src, D);
  const count: Record<string, number> = {};
  for (const n of r.nodes) if (n.data.shape !== 'frame') count[n.data.shape] = (count[n.data.shape] ?? 0) + 1;
  const frames = r.nodes.filter((n) => n.data.shape === 'frame');
  const bad = r.warnings ? problemLines(src) : [];
  return {
    r,
    report: {
      ok: r.nodes.length > 0 && r.warnings === 0,
      title: r.title ?? null,
      direction: r.dir,
      shapes: Object.values(count).reduce((a, b) => a + b, 0),
      byShape: count,
      frames: frames.map((f) => f.data.label),
      lines: r.edges.length,
      labelledLines: r.edges.filter((e) => e.data?.label).length,
      flowingLines: r.edges.filter((e) => e.data?.animated).length,
      styledShapes: r.nodes.filter((n) => n.data.fill || n.data.stroke || n.data.bold || n.data.fontSize).length,
      styledLines: r.edges.filter((e) => e.data?.color || (e.data?.width ?? 1.6) !== 1.6 || e.data?.pathType !== 'smooth').length,
      warnings: r.warnings,
      problemLines: bad,
      hints: hints(src, r.nodes, r.edges),
    },
  };
}

function docOf(src: string, title?: string): DocFile {
  const { r } = summary(src);
  if (!r.nodes.length) die('no shapes in this code');
  return { app: 'pzorion-flow', version: 1, title: (title || r.title || 'فلوچارت از Mermaid').slice(0, 120), nodes: cleanNodes(r.nodes), edges: cleanEdges(r.edges), edgeDefaults: { ...D } };
}

async function main() {
  const [cmd, file, ...rest] = process.argv.slice(2);
  const opt = (k: string) => {
    const i = rest.indexOf(k);
    return i >= 0 ? rest[i + 1] : undefined;
  };
  if (cmd === 'check') {
    console.log(JSON.stringify(summary(load(file)).report, null, 1));
    return;
  }
  if (cmd === 'json') {
    const out = rest[0] || die('usage: json <file.mmd> <out.json>');
    writeFileSync(out, JSON.stringify(docOf(load(file), opt('--title')), null, 1));
    console.log(JSON.stringify({ ok: true, file: out }));
    return;
  }
  if (cmd === 'publish') {
    const src = load(file);
    const { report } = summary(src);
    if (!report.ok && !rest.includes('--force')) die(`not published: fix these first (or pass --force)\n${JSON.stringify(report, null, 1)}`);
    const doc = docOf(src, opt('--title'));
    const res = await fetch(`${BASE}/api/d`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: doc.title, data: doc }) });
    const body = (await res.json().catch(() => ({}))) as { id?: string; key?: string; detail?: string };
    if (!res.ok || !body.id || !body.key) die(`publish failed: HTTP ${res.status} ${body.detail ?? ''}`);
    console.log(
      JSON.stringify({ ok: true, title: doc.title, shapes: report.shapes, frames: report.frames.length, lines: report.lines, view: `${BASE}/d/${body.id}`, edit: `${BASE}/d/${body.id}#edit=${body.key}`, id: body.id }, null, 1),
    );
    return;
  }
  die('usage: check|publish|json <file.mmd> [--title T]');
}

main().catch((e) => die(String(e?.stack || e)));
