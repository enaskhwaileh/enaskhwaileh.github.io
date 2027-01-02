"""Generate the personal journal from dated Markdown files."""
import argparse
import datetime as dt
import html
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
from email.utils import format_datetime

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://www.enaskhwaileh.com"
POSTS = ROOT / "blog" / "posts"
ESC = html.escape

MARK = '<span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>'
NAV = (
    ("/#research", "Research"), ("/#publications", "Publications"),
    ("/blog/", "Blog"), ("/#software", "Software"),
    ("/#journey", "Journey"), ("/#teaching", "Teaching"), ("/#contact", "Contact"),
)


class Excerpt(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.inside = False
        self.done = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == "p" and not self.done:
            self.inside = True

    def handle_endtag(self, tag):
        if tag == "p" and self.inside:
            self.inside = False
            self.done = True

    def handle_data(self, data):
        if self.inside:
            self.parts.append(data)


def summary(body):
    parser = Excerpt()
    parser.feed(body)
    value = " ".join("".join(parser.parts).split())
    if len(value) > 200:
        return value[:197].rsplit(" ", 1)[0] + "…"
    return value


def date_label(date):
    return date.strftime("%d %B %Y").lstrip("0")


def page(title, description, path, body, article=False):
    navigation = "".join(
        f'<a href="{href}"' + (' class="active" aria-current="page"' if href == "/blog/" and not article else ' class="active"' if href == "/blog/" else "") + f'>{label}</a>'
        for href, label in NAV
    )
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="author" content="Enas Khwaileh">
  <meta name="description" content="{ESC(description)}">
  <meta name="theme-color" content="#191744">
  <title>{ESC(title)} | Enas Khwaileh</title>
  <link rel="canonical" href="{DOMAIN}{path}">
  <link rel="alternate" type="application/rss+xml" title="Notes along the way" href="/blog/feed.xml">
  <meta property="og:type" content="{'article' if article else 'website'}">
  <meta property="og:title" content="{ESC(title)} | Enas Khwaileh">
  <meta property="og:description" content="{ESC(description)}">
  <meta property="og:url" content="{DOMAIN}{path}">
  <link rel="stylesheet" href="/assets/portfolio-v2/style.css">
  <link rel="stylesheet" href="/assets/portfolio-v2/blog.css">
  <script defer src="/assets/portfolio-v2/blog.js"></script>
</head>
<body class="blog-page">
<a class="skip" href="#main">Skip to content</a>
<header class="nav-shell">
  <nav class="nav wrap" aria-label="Main navigation">
    <a class="brand" href="/" aria-label="Enas Khwaileh home">{MARK}<span>Enas <b>Khwaileh</b></span></a>
    <button class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="navlinks">Menu <span aria-hidden="true">☰</span></button>
    <div class="navlinks" id="navlinks">{navigation}</div>
    <a class="nav-cv" href="/">Home</a>
  </nav>
</header>
<main id="main">
{body}
</main>
<footer><div class="wrap footer-inner"><a class="brand" href="/">{MARK}<span>Enas <b>Khwaileh</b></span></a><span>© {dt.date.today().year} Enas Khwaileh</span><a href="/blog/feed.xml">RSS feed</a><a href="#main">Back to top ↑</a></div></footer>
</body>
</html>
'''


def load_posts():
    posts = []
    for path in sorted(POSTS.glob("*.md"), reverse=True):
        match = re.fullmatch(r"(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)", path.stem)
        if not match:
            raise ValueError(f"{path.name}: use YYYY-MM-DD-short-title.md")
        date = dt.date.fromisoformat(match.group(1))
        source = path.read_text(encoding="utf-8").lstrip("\ufeff\n\r ")
        heading, _, content = source.partition("\n")
        if not heading.startswith("# ") or not heading[2:].strip():
            raise ValueError(f"{path.name}: first line must be # Your title")
        title = heading[2:].strip()
        if not content.strip():
            raise ValueError(f"{path.name}: add your post below the title")
        result = subprocess.run(
            ["pandoc", "--from=markdown-raw_html-raw_attribute", "--to=html5", "--wrap=none"],
            input=content, capture_output=True, text=True, encoding="utf-8", check=True
        )
        posts.append({"title": title, "date": date, "url": f"/blog/{path.stem}/", "body": result.stdout, "summary": summary(result.stdout)})
    return posts


def archive(posts):
    if posts:
        cards = "".join(
            f'<article class="blog-card"><time datetime="{p["date"].isoformat()}">{date_label(p["date"])}</time>'
            f'<div><h2><a href="{p["url"]}">{ESC(p["title"])}</a></h2>'
            + (f'<p>{ESC(p["summary"])}</p>' if p["summary"] else "")
            + f'<a class="read-entry" href="{p["url"]}" aria-label="Read {ESC(p["title"])}">Read entry <span aria-hidden="true">↗</span></a></div></article>'
            for p in posts
        )
        entries = f'''<div class="archive-top"><h2>Latest entries</h2><label class="blog-search">Search entries<input type="search" id="blog-search" placeholder="Search the journal"></label></div>
        <div class="blog-list" id="blog-list">{cards}</div><p id="blog-empty" class="blog-empty" hidden>No entries match your search.</p>'''
    else:
        entries = '''<div class="archive-top"><h2>Latest entries</h2></div>
        <div class="blog-empty-state"><span class="empty-knot" aria-hidden="true">''' + MARK + '''</span><div><h3>The journal begins here.</h3><p>No entries published yet.</p></div></div>'''
    return page("Notes along the way", "Daily writing, research notes, and reflections by Enas Khwaileh.", "/blog/", f'''
<section class="journal-hero">
  <div class="wrap journal-hero-inner">
    <div>
      <p class="journal-eyebrow">The blog</p>
      <h1>Notes along <em>the way.</em></h1>
      <p class="journal-intro">A space to think, learn, and write — one day at a time.</p>
    </div>
    <div class="journal-art" aria-hidden="true"><i></i><i></i><i></i><span></span></div>
  </div>
  <div class="wrap journal-signature"><span class="signature-knot" aria-hidden="true"><i></i><i></i><i></i></span><em>Everything is connected.</em></div>
</section>
<section class="wrap journal-archive" aria-label="Journal entries">
  {entries}
</section>''')


def article(post, newer, older):
    title, date = post["title"], post["date"]
    navigation = []
    if newer:
        navigation.append(f'<a href="{newer["url"]}"><small>Newer entry</small>{ESC(newer["title"])}</a>')
    if older:
        navigation.append(f'<a href="{older["url"]}"><small>Older entry</small>{ESC(older["title"])}</a>')
    links = f'<nav class="entry-nav" aria-label="More entries">{"".join(navigation)}</nav>' if navigation else ""
    return page(title, post["summary"] or title, post["url"], f'''
<div class="entry-header">
  <div class="entry-width">
    <a class="entry-back" href="/blog/">← All entries</a>
    <time datetime="{date.isoformat()}">{date_label(date)}</time>
    <h1>{ESC(title)}</h1>
    <p class="entry-byline"><img src="/assets/img/enas-profile-2027.jpg" alt="" width="42" height="42"> Enas Khwaileh</p>
  </div>
</div>
<article class="entry-width entry-content">{post["body"]}</article>
<div class="entry-width entry-end">
  <p class="entry-signature">{MARK}<em>Everything is connected.</em></p>
  {links}
  <a class="read-entry" href="/blog/">← All blog entries</a>
</div>''', article=True)


def rss(posts):
    items = []
    for p in posts:
        date = format_datetime(dt.datetime.combine(p["date"], dt.time(), tzinfo=dt.timezone.utc))
        url = DOMAIN + p["url"]
        items.append(f'<item><title>{ESC(p["title"])}</title><link>{url}</link><guid>{url}</guid><pubDate>{date}</pubDate><description>{ESC(p["summary"])}</description></item>')
    return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Notes along the way — Enas Khwaileh</title><link>' + DOMAIN + '/blog/</link><description>Research notes and reflections by Enas Khwaileh.</description>' + "".join(items) + '</channel></rss>\n'


def build(output):
    output = output.resolve()
    if output == ROOT or ROOT not in output.parents:
        raise ValueError("Output must be a dedicated directory inside the repository.")
    # Only public website assets are copied; source posts and build code stay in Git.
    output.mkdir(parents=True, exist_ok=True)
    for name in ("index.html", "CNAME", "robots.txt", "sitemap.xml"):
        shutil.copy2(ROOT / name, output / name)
    shutil.copytree(ROOT / "assets", output / "assets", dirs_exist_ok=True)
    blog = output / "blog"
    if blog.exists():
        shutil.rmtree(blog)
    blog.mkdir()
    posts = load_posts()
    (blog / "index.html").write_text(archive(posts), encoding="utf-8")
    (blog / "feed.xml").write_text(rss(posts), encoding="utf-8")
    for idx, post in enumerate(posts):
        target = output / post["url"].strip("/")
        target.mkdir(parents=True, exist_ok=True)
        newer = posts[idx - 1] if idx else None
        older = posts[idx + 1] if idx + 1 < len(posts) else None
        (target / "index.html").write_text(article(post, newer, older), encoding="utf-8")
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    urls = ["/blog/"] + [p["url"] for p in posts]
    extra = "".join(f"  <url><loc>{DOMAIN}{url}</loc></url>\n" for url in urls)
    (output / "sitemap.xml").write_text(sitemap.replace("</urlset>", extra + "</urlset>"), encoding="utf-8")
    print(f"Built journal with {len(posts)} published entries.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "_site")
    args = parser.parse_args()
    build(args.output)
