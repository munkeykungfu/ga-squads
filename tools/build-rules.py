#!/usr/bin/env python3
"""Build app/rules.js and app/img/rules/*.jpg from Bandai's Official Core Rulebook PDF.

Usage: python3 tools/build-rules.py <rulebook.pdf> <version> <updated YYYY-MM-DD> <source url>
Needs PyMuPDF (pip install pymupdf). Run from the repo root.

Sections follow the rulebook's own index (pages 2-4). Diagrams (images, drawn boxes and their labels)
are cut out of each page as JPEGs; everything else becomes searchable HTML text.
"""
import sys, re, json, os, html
import pymupdf

PDF, VER, UPD, URL = sys.argv[1:5]
URL_IMG = "img/rules"                # path the app uses
OUT_IMG = os.path.join("app", URL_IMG)  # where the files are written
doc = pymupdf.open(PDF)
os.makedirs(OUT_IMG, exist_ok=True)
for f in os.listdir(OUT_IMG):
    os.remove(os.path.join(OUT_IMG, f))

def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())

def slug(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")

# ---- 1. index (table of contents) ----
toc = []
for pn in range(1, 4):
    for b in doc[pn].get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            t = "".join(s["text"] for s in l["spans"]).strip()
            m = re.match(r"^(.*?)\s*\.{3,}\s*(\d+)$", t)
            if not m:
                continue
            x = l["bbox"][0]
            lvl = 1 if x < 78 else (2 if x < 88 else 3)
            toc.append({"t": m.group(1).strip(), "l": lvl, "p": int(m.group(2))})
if not toc:
    sys.exit("No index found")

# ---- 2. page content ----
def merge_rects(rs, pad=8):
    rs = [pymupdf.Rect(r) for r in rs]
    changed = True
    while changed:
        changed = False
        out = []
        while rs:
            a = rs.pop()
            grown = True
            while grown:
                grown = False
                for b in rs[:]:
                    if (a + (-pad, -pad, pad, pad)).intersects(b):
                        a |= b
                        rs.remove(b)
                        grown = changed = True
            out.append(a)
        rs = out
    return rs

HL = []  # yellow highlight rectangles on the current page: Bandai marks text changed in this version
def span_html(sp):
    t = html.escape(sp["text"])
    r = pymupdf.Rect(sp["bbox"])
    marked = t.strip() and any(h.contains(pymupdf.Point((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)) for h in HL)
    bold = "Bold" in sp["font"] or sp["flags"] & 16
    ital = "Italic" in sp["font"] or sp["flags"] & 2
    if t.strip() and bold:
        t = "<b>" + t + "</b>"
    if t.strip() and ital:
        t = "<i>" + t + "</i>"
    if marked:
        t = '<mark class="rbn">' + t + "</mark>"
    return t

def is_hl(dr):
    f = dr.get("fill")
    return f is not None and f[0] > .9 and f[1] > .9 and f[2] < .2

# the Change Log at the end is a table: Date, Section, Revision Type, Summary
def changelog_rows(pages):
    rows = []
    for pn in pages:
        page = doc[pn]
        cols = sorted({round(dr["rect"].x0) for dr in page.get_drawings() if dr.get("fill") and dr["fill"][2] > .9 and dr["fill"][0] < .9 and dr["rect"].height > 15}) or [73, 135, 233, 318]
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(x["text"] for x in l["spans"]).strip()
                y = l["bbox"][1]
                if not t or y < 60 or y > page.rect.height - 60 or t == "Change Log":
                    continue
                if t in ("Date", "Section", "Revision Type", "Summary"):
                    continue
                # column = the table cell (blue header boxes) the line starts in
                c = max([i for i, v in enumerate(cols) if l["bbox"][0] >= v - 2] or [0])
                if c == 0 and re.fullmatch(r"\d{1,2}/\d{1,2}/\d{2}", t):
                    rows.append(["", "", "", ""])
                if not rows:
                    continue
                prev = rows[-1][c]
                rows[-1][c] = prev + t if prev.endswith("-") and not prev.endswith(" -") else (prev + " " + t).strip()
    return rows

items = []  # sequence of ("h", tocentry) / ("p"|"li1"|"li2"|"ol", html, text) / ("fig", src, text) / ("box", html, text)
figno = 0
ti = 0  # next index entry expected
CL = next((e for e in toc if e["t"].lower() == "change log"), None)
for pn in range(4, len(doc)):
    page = doc[pn]
    if CL and pn + 1 >= CL["p"]:
        if ti < len(toc) and toc[ti] is CL:
            items.append(("h", CL, pn + 1))
            ti += 1
            rows = changelog_rows(range(pn, len(doc)))
            th = "".join("<th>%s</th>" % c for c in ("Date", "Section", "Revision type", "Summary"))
            tr = "".join("<tr>" + "".join("<td>%s</td>" % html.escape(c).replace(" ● ", "<br>● ") for c in r) + "</tr>" for r in rows)
            items.append(("tbl", '<table class="rbcl"><thead><tr>%s</tr></thead><tbody>%s</tbody></table>' % (th, tr), " ".join(" ".join(r) for r in rows), pn + 1))
        continue
    HL = [pymupdf.Rect(dr["rect"]) for dr in page.get_drawings() if is_hl(dr)]
    H = page.rect.height
    d = page.get_text("dict")
    lines = []
    for b in d["blocks"]:
        if b["type"] != 0:
            continue
        for l in b["lines"]:
            t = "".join(s["text"] for s in l["spans"])
            y = l["bbox"][1]
            if y < 60 or (y > H - 60 and re.fullmatch(r"\s*\d+\s*", t)):
                continue
            lines.append(l)
    # figure rectangles: images that are not inline icons, and vector drawings
    imgs = page.get_image_info()
    inline = []
    rects = []
    for im in imgs:
        r = pymupdf.Rect(im["bbox"])
        if r.height <= 14:
            inline.append(r)  # small label or icon inside the text
        elif r.width > 4 and r.height > 4:
            rects.append(r)
    tl = [(pymupdf.Rect(l["bbox"]), len("".join(x["text"] for x in l["spans"]).split())) for l in lines]
    def words_in(r):
        return sum(n for lr, n in tl if r.contains(pymupdf.Point((lr.x0 + lr.x1) / 2, (lr.y0 + lr.y1) / 2)))
    # a picture that is only the background of a caption box (text on top) is a text box
    boxes = [r for r in rects if words_in(r) > 12]
    rects = [r for r in rects if r not in boxes]
    pics = [pymupdf.Rect(r) for r in rects]
    for dr in page.get_drawings():
        if is_hl(dr):
            continue  # change highlight, not a diagram
        r = dr["rect"]
        if r.width < 1 and r.height < 1:
            continue
        if r.width > page.rect.width * .9 and r.height > page.rect.height * .9:
            continue
        if min(r.width, r.height) < 3 and not any(r.intersects(q) for q in pics):
            continue  # connector line between a picture and its caption box
        inside = words_in(r)
        overlap = sum((r & q).get_area() for q in pics if r.intersects(q))
        if inside > 12 and overlap < r.get_area() * .3:
            boxes.append(r)  # caption or example box: keep as readable text
        else:
            rects.append(r)
    regions = [r for r in merge_rects(rects) if r.width * r.height > 900 and r.width > 20 and r.height > 20]
    regions += merge_rects(boxes, pad=2)
    # connector lines next to caption boxes are dropped
    inline = [r for r in inline if min(r.width, r.height) >= 4 or not any((b + (-30, -30, 30, 30)).intersects(r) for b in boxes)]
    bregs = merge_rects(boxes, pad=2)
    # a picture never reaches into a caption box beside it
    def trim(g):
        for b in bregs:
            if b.x0 > (g.x0 + g.x1) / 2 and b.y0 < g.y1 + 20 and b.y1 > g.y0 - 20:
                inner = [q for q in pics if g.contains(q)]
                if inner:  # cut off the connector line that runs to the caption box
                    g = pymupdf.Rect(g.x0, g.y0, min(g.x1, b.x0 - 2, max(q.x1 for q in inner)), g.y1)
        return g
    regions = [trim(g) for g in regions[:len(regions) - len(bregs)]] + regions[len(regions) - len(bregs):]
    # small pictures that touch a diagram belong to the diagram
    for r in inline[:]:
        for i, g in enumerate(regions):
            if (g + (-8, -8, 8, 8)).intersects(r) and not any(b.intersects(r) for b in bregs):
                regions[i] = g | r
                inline.remove(r)
                break
    # text lines inside a region belong to it
    reg_lines = {i: [] for i in range(len(regions))}
    body = []
    for l in lines:
        lr = pymupdf.Rect(l["bbox"])
        c = ((lr.x0 + lr.x1) / 2, (lr.y0 + lr.y1) / 2)
        hit = None
        for i, r in enumerate(regions):
            if r.contains(pymupdf.Point(*c)):
                hit = i
                break
        if hit is None:
            body.append(l)
        else:
            reg_lines[hit].append(l)
    # a drawn box that holds only text (no picture) stays as text
    for i, r in enumerate(regions):
        has_img = any(r.intersects(q) for q in pics)
        words = sum(len("".join(s["text"] for s in l["spans"]).split()) for l in reg_lines[i])
        regions[i] = (r, has_img, words)
    entries = []
    for l in body:
        entries.append((l["bbox"][1], "line", l))
    # icons that sit on a line of their own (no text beside them)
    for r in inline:
        if not any(pymupdf.Rect(l["bbox"]).intersects(r) and "".join(s["text"] for s in l["spans"]).strip() for l in body):
            entries.append((r.y0, "icon", r))
    for i, (r, has_img, words) in enumerate(regions):
        entries.append((r.y0, "reg", (r, has_img, words, reg_lines[i])))
    entries.sort(key=lambda e: e[0])
    for _, kind, obj in entries:
        if kind == "reg":
            r, has_img, words, rl = obj
            txt = " ".join("".join(s["text"] for s in l["spans"]).strip() for l in sorted(rl, key=lambda l: (l["bbox"][1], l["bbox"][0]))).strip()
            txt = re.sub(r"\s+", " ", txt)
            if not has_img and words > 12:
                hh = " ".join("".join(span_html(s) for s in l["spans"]) for l in sorted(rl, key=lambda l: (l["bbox"][1], l["bbox"][0])))
                items.append(("box", re.sub(r"\s+", " ", hh).strip(), txt, pn + 1))
                continue
            if not has_img and words == 0 and r.height < 30:
                continue  # decorative line or empty frame
            figno += 1
            name = "p%02d-%d.jpg" % (pn + 1, figno)
            clip = (r + (-2, -2, 2, 2)) & page.rect
            pix = page.get_pixmap(clip=clip, matrix=pymupdf.Matrix(1.75, 1.75))
            pix.save(os.path.join(OUT_IMG, name), jpg_quality=72)
            items.append(("fig", URL_IMG + "/" + name, txt, pn + 1, round(clip.width * 1.75), round(clip.height * 1.75)))
            continue
        if kind == "icon":
            figno += 1
            name = "p%02d-i%d.png" % (pn + 1, figno)
            page.get_pixmap(clip=obj, matrix=pymupdf.Matrix(3, 3)).save(os.path.join(OUT_IMG, name))
            items.append(("cont", '<img class="ri" src="%s/%s" alt="" style="width:%.0fpx">' % (URL_IMG, name, obj.width * 1.35), "", pn + 1, obj.x0))
            continue
        l = obj
        raw = "".join(s["text"] for s in l["spans"])
        t = raw.strip()
        if not t:
            items.append(("gap",))
            continue
        # headings from the index
        sp = [s for s in l["spans"] if s["text"].strip()]
        bold = "Bold" in sp[0]["font"]
        if bold and sp[0]["size"] >= 11.5 and ti < len(toc) and norm(t).startswith(norm(toc[ti]["t"])[:max(6, len(norm(toc[ti]["t"])) - 1)]):
            items.append(("h", toc[ti], pn + 1))
            ti += 1
            continue
        h = "".join(span_html(s) for s in l["spans"]).strip()
        # inline icons inside this line
        for r in inline:
            if pymupdf.Rect(l["bbox"]).intersects(r) and t:
                figno += 1
                name = "p%02d-i%d.png" % (pn + 1, figno)
                page.get_pixmap(clip=r, matrix=pymupdf.Matrix(3, 3)).save(os.path.join(OUT_IMG, name))
                tag = '<img class="ri" src="%s/%s" alt="" style="width:%.0fpx">' % (URL_IMG, name, r.width * 1.35)
                h = tag + " " + h if r.x0 <= l["bbox"][0] + 5 else h + " " + tag
        x = l["bbox"][0]
        if t.startswith("●"):
            items.append(("li1", h.replace("●", "", 1).strip(), t[1:].strip(), pn + 1))
        elif t.startswith("○"):
            items.append(("li2", h.replace("○", "", 1).strip(), t[1:].strip(), pn + 1))
        elif re.match(r"^\d+\.\s", t) and x > 84:
            items.append(("li1", '<span class="n">' + h, t, pn + 1))
        elif re.match(r"^[a-z]\.\s", t) and x > 110:
            items.append(("li2", '<span class="n">' + h, t, pn + 1))
        else:
            items.append(("cont" if x > 100 else "p", h, t, pn + 1, x))

if ti < len(toc):
    print("WARNING: headings not found:", [e["t"] for e in toc[ti:]], file=sys.stderr)

# ---- 3. join lines into paragraphs and lists, split into sections ----
secs = []
cur = None
blocks = []  # html blocks of current section
txts = []
def flush():
    if cur is not None:
        cur["h"] = "".join(blocks)
        cur["x"] = re.sub(r"\s+", " ", " ".join(txts)).strip()
open_ = None  # ("p"|"li1"|"li2", html, text)
lst = []      # list stack html
def close_par():
    global open_
    if open_:
        k, h, t = open_
        if k == "p":
            blocks.append("<p>" + h + "</p>")
        elif k == "box":
            blocks.append('<div class="rbx">' + h + "</div>")
        else:
            lst.append((k, h))
        txts.append(t)
        open_ = None
def li(h):
    # numbered steps keep the rulebook's own numbers instead of a bullet
    return '<li class="n">' + h.replace('<span class="n">', "", 1) + "</li>" if h.startswith('<span class="n">') else "<li>" + h + "</li>"
def close_list():
    global lst
    if lst:
        out = "<ul>"
        inner = False
        for k, h in lst:
            if k == "li2":
                if not inner:
                    out = out[:-5] if out.endswith("</li>") else out
                    out += "<ul>"
                    inner = True
                out += li(h)
            else:
                if inner:
                    out += "</ul></li>"
                    inner = False
                out += li(h)
        if inner:
            out += "</ul></li>"
        out += "</ul>"
        blocks.append(out)
        lst = []

for it in items:
    k = it[0]
    if k == "h":
        close_par(); close_list(); flush()
        e = it[1]
        cur = {"id": slug(e["t"]), "t": e["t"], "l": e["l"], "p": it[2]}
        ids = [s["id"] for s in secs]
        if cur["id"] in ids:
            cur["id"] += "-" + str(it[2])
        secs.append(cur)
        blocks, txts = [], []
        continue
    if cur is None:
        continue
    if k == "gap":
        close_par()
        continue
    if k == "tbl":
        close_par(); close_list()
        blocks.append(it[1]); txts.append(it[2])
        continue
    if k == "fig":
        close_par(); close_list()
        blocks.append('<figure><img src="%s" alt="Diagram from rulebook page %d" loading="lazy" width="%d" height="%d"></figure>' % (it[1], it[3], it[4], it[5]))
        if it[2]:
            txts.append(it[2])
        continue
    if k == "box":
        close_par(); close_list()
        open_ = ("box", it[1], it[2]); close_par()
        continue
    if k in ("li1", "li2"):
        close_par()
        open_ = (k, it[1], it[2])
        continue
    if k == "cont" and open_ and open_[0] in ("li1", "li2"):
        open_ = (open_[0], open_[1] + " " + it[1], open_[2] + " " + it[2])
        continue
    # plain line
    if open_ and open_[0] == "p":
        open_ = ("p", open_[1] + " " + it[1], open_[2] + " " + it[2])
    elif open_ and open_[0] in ("li1", "li2"):
        open_ = (open_[0], open_[1] + " " + it[1], open_[2] + " " + it[2])
    else:
        close_list()
        open_ = ("p", it[1], it[2])
close_par(); close_list(); flush()

# tidy html: merge adjacent bold/italic tags, drop empty ones
for s in secs:
    h = s["h"]
    h = re.sub(r"</b>(\s*)<b>", r"\1", h)
    h = re.sub(r"</i>(\s*)<i>", r"\1", h)
    h = re.sub(r'</mark>(\s*)<mark class="rbn">', r"\1", h)
    h = re.sub(r"\s+", " ", h)
    h = h.replace("<p> </p>", "").replace("<p></p>", "")
    s["h"] = h

# glossary: one entry per term
gl = []
g = next((s for s in secs if s["t"].lower() == "glossary"), None)
if g:
    for m in re.finditer(r'<p>(<mark class="rbn">)?<b>([^<]{1,60}?):\s*</b>(</mark>)?(.*?)</p>', g["h"]):
        gl.append({"id": "g-" + slug(m.group(2)), "t": m.group(2).strip(), "h": ('<mark class="rbn">' if m.group(1) and not m.group(3) else "") + m.group(4).strip()})
    g["h"] = ""
    g["x"] = ""

data = {"v": VER, "upd": UPD, "url": URL, "pages": len(doc), "secs": secs, "gl": gl}
with open("app/rules.js", "w", encoding="utf-8") as f:
    f.write("// Official Core Rulebook text, built by tools/build-rules.py from Bandai's PDF. Do not edit by hand.\n")
    f.write("var RB=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("sections", len(secs), "glossary", len(gl), "figures", figno, file=sys.stderr)

# keep the service worker's offline list in step with the diagram files
sw = open("app/sw.js", encoding="utf-8").read()
files = ",".join('"%s/%s"' % (URL_IMG, f) for f in sorted(os.listdir(OUT_IMG)))
sw = re.sub(r'(,"img/rules/[^"]+")+', "", sw)
sw = sw.replace('"rules.js",', '"rules.js",' + files + ",", 1)
open("app/sw.js", "w", encoding="utf-8").write(sw)
print("Bump the cache name V in app/sw.js before publishing.", file=sys.stderr)
