#!/usr/bin/env python3
"""Turn Mermaid flowchart code into a link that opens it, already built, in flu.pzorion.ir.

    python3 make_link.py chart.mmd        (or:  cat chart.mmd | python3 make_link.py)

Prints JSON: {"link": "...", "warnings": [...]}. The link carries the code compressed in its
#fragment (raw deflate, base64url), so it never reaches any server: the browser builds the chart.
Warnings are the common mistakes the flu importer cannot read; fix them and run again.
"""
import base64
import json
import re
import sys
import zlib

SHAPES = set(["rect","rounded","stadium","terminal","pill","diam","diamond","decision","question","lean","lean-r","lean-l","in-out","cyl","database","db","subproc","subprocess","hex","prepare","doc","document","docs","documents","circle","circ","sm-circ","delay","half-rounded-rectangle","manual-input","sl-rect","manual","trap-t","notch-pent","loop-limit","off-page","flag","display","stored-data","bow-rect","text","ellipse","odd","fr-rect","framed-rectangle","lin-doc","lined-document","tag-doc","st-doc","stacked-document","lin-cyl","disk","h-cyl","das","dbl-circ","double-circle","fr-circ","stop","start","f-circ","trap-b","inv-trapezoid","lean-right","lean-left","curv-trap","notched-pentagon","flipped-triangle","comment","brace","brace-l","brace-r","braces","note","event","proc","process","notch-rect","card"])


def lint(code: str) -> list:
    w = []
    body = re.sub(r'^\s*---\s*\n.*?\n\s*---\s*\n', '', code, count=1, flags=re.S)
    lines = [l for l in body.splitlines() if l.strip() and not l.strip().startswith('%%')]
    if not lines or not re.match(r'\s*(flowchart|graph)\b', lines[0], re.I):
        w.append('the first line must be "flowchart TD" (or LR / RL / BT); only flowcharts are supported')
    opened = sum(1 for l in lines if re.match(r'\s*subgraph\s', l, re.I))
    closed = sum(1 for l in lines if re.match(r'\s*end\s*$', l, re.I))
    if opened != closed:
        w.append(f'{opened} subgraph but {closed} end')
    for i, l in enumerate(body.splitlines(), 1):
        s = l.strip()
        for m in re.finditer(r'@\{[^}]*\bshape\s*:\s*([\w-]+)', s):
            if m.group(1).lower() not in SHAPES:
                w.append(f'line {i}: unknown shape "{m.group(1)}" (drawn as a plain rectangle)')
        if re.match(r'[A-Za-z_]\w*-\w+\s*[\[({>]', s) or re.search(r'(-->|---|==>|-\.->)\s*[A-Za-z_]\w*-\w+\s*[\[({]', s):
            w.append(f'line {i}: an id contains "-"; ids may only use letters, digits and _')
        if re.match(r'(click|direction)\s', s, re.I):
            w.append(f'line {i}: "{s.split()[0]}" is ignored by flu')
        for lab in re.findall(r'[\[({]"?([^\]\)}"|]{43,})"?[\])}]', s):
            if '<br' not in lab:
                w.append(f'line {i}: a label longer than 42 characters; break it with <br>')
    return w


def main():
    code = open(sys.argv[1], encoding='utf-8').read() if len(sys.argv) > 1 else sys.stdin.read()
    code = code.strip() + '\n'
    co = zlib.compressobj(9, zlib.DEFLATED, -15)  # raw deflate: the page reads it with DecompressionStream('deflate-raw')
    raw = co.compress(code.encode('utf-8')) + co.flush()
    link = 'https://flu.pzorion.ir/#mmdz=' + base64.urlsafe_b64encode(raw).decode().rstrip('=')
    print(json.dumps({'link': link, 'length': len(link), 'warnings': lint(code)}, ensure_ascii=False, indent=1))


main()
