"""Splits a page into translatable segments (shared by build-en.py).

A segment is a run of text plus inline tags between two block-level tags, or the value of a
human-readable attribute, or a string inside JSON-LD / inline scripts. Only Cyrillic ones count.
"""
import re

CYR = re.compile(r"[Ѐ-ӿ]")
INLINE = {"a", "strong", "em", "b", "i", "span", "br", "u", "small", "sup", "sub", "mark", "s", "wbr", "code", "q", "cite", "abbr", "time"}
TOKEN = re.compile(r"<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<svg\b.*?</svg>|<[^>]+>|[^<]+", re.S | re.I)
ATTR = re.compile(r'(\s(?:alt|title|aria-label|content|placeholder|data-[\w-]+|value|label)=")([^"]*)(")')
JSSTR = re.compile(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'|`((?:[^`\\]|\\.)*)`')

def rewrite(html, tr):
    """Returns html with tr(segment) applied to every Cyrillic segment."""
    out, run = [], []

    def flush():
        if not run:
            return
        s = "".join(run)
        run.clear()
        if not CYR.search(re.sub(r"<[^>]+>", "", s)):
            out.append(attrs(s))
            return
        # peel whitespace and tags that wrap the whole run, so keys stay small
        lead = re.match(r"\s*", s).group(0)
        tail = re.search(r"\s*$", s).group(0)
        core = s[len(lead):len(s) - len(tail)]
        out.append(lead + tr(re.sub(r"\s+", " ", core)) + tail)

    def attrs(tag):
        return ATTR.sub(lambda m: m[1] + tr(m[2]) + m[3] if CYR.search(m[2]) else m[0], tag)

    def js(code):
        def one(m):
            for i, q in ((1, '"'), (2, "'"), (3, "`")):
                if m[i] is not None:
                    return q + tr(m[i]) + q if CYR.search(m[i]) else m[0]
        # leave comments alone: they are not shown to anyone
        return JSSTR.sub(one, code)

    for t in TOKEN.findall(html):
        low = t[:8].lower()
        if t.startswith("<!--"):
            flush(); out.append(t)
        elif low.startswith("<script"):
            flush(); out.append(js(t))
        elif low.startswith(("<style", "<svg")):
            flush(); out.append(attrs(t))
        elif t.startswith("<"):
            name = re.match(r"</?\s*([\w-]+)", t)
            if name and name[1].lower() in INLINE:
                run.append(t)
            else:
                flush(); out.append(attrs(t))
        else:
            run.append(t)
    flush()
    return "".join(out)
