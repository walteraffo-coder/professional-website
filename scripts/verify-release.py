from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
import json

DIST = Path("dist")
SITE = "https://farmsandextracts.com"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}

def require(condition, message):
    if not condition:
        raise SystemExit("FAIL: " + message)

class PageAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.links = []
        self.images = []
        self.meta = {}
        self.schemas = []
        self.h1 = 0
        self.collecting = False
        self.buffer = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)

        if tag == "h1":
            self.h1 += 1

        if tag == "link" and a.get("rel") == "canonical":
            self.canonicals.append(a.get("href"))

        if tag == "a":
            self.links.append(a.get("href", ""))

        if tag == "img":
            self.images.append(a)

        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key:
                self.meta[key] = a.get("content")

        if tag == "script" and a.get("type") == "application/ld+json":
            self.collecting = True
            self.buffer = ""

    def handle_data(self, data):
        if self.collecting:
            self.buffer += data

    def handle_endtag(self, tag):
        if tag == "script" and self.collecting:
            self.schemas.append(json.loads(self.buffer))
            self.collecting = False

def inspect(path):
    require(path.is_file(), str(path))
    audit = PageAudit()
    audit.feed(path.read_text())
    return audit

urls = [
    item.text for item in
    ET.parse(DIST / "sitemap.xml").findall(".//s:loc", NS)
]

require(len(urls) == len(set(urls)), "Duplicate sitemap URLs")
require(len(urls) >= 9, "Unexpected sitemap reduction")
require(SITE + "/" in urls, "Homepage missing from sitemap")

home = inspect(DIST / "index.html")

require(
    home.canonicals == [SITE + "/"],
    "Homepage canonical mismatch"
)

require(
    (DIST / "CNAME").read_text().strip()
    == "farmsandextracts.com",
    "Custom domain mismatch"
)

require(
    SITE + "/sitemap.xml"
    in (DIST / "robots.txt").read_text(),
    "Robots sitemap mismatch"
)

descriptions = set()
products = 0

for url in urls:
    require(url.startswith(SITE + "/"), "Foreign sitemap domain")

    route = urlparse(url).path

    if route == "/":
        continue

    require(
        route.startswith("/products/"),
        "Unexpected sitemap route"
    )

    page = inspect(
        DIST / route.strip("/") / "index.html"
    )

    require(page.canonicals == [url], route + " canonical")
    require(page.h1 == 1, route + " heading")

    description = page.meta.get("description")

    require(bool(description), route + " description")
    require(description not in descriptions, "Duplicate description")

    descriptions.add(description)

    require(page.meta.get("og:url") == url, route + " Open Graph")
    require(route in home.links, route + " homepage link")
    require("/#contact" in page.links, route + " enquiry link")

    nodes = [
        node
        for schema in page.schemas
        for node in schema.get("@graph", [schema])
    ]

    require(
        any(n.get("@type") == "Product"
            and n.get("url") == url for n in nodes),
        route + " Product schema"
    )

    require(
        any(n.get("@type") == "BreadcrumbList" for n in nodes),
        route + " Breadcrumb schema"
    )

    for image in page.images:
        src = image.get("src", "")

        require(bool(image.get("alt")), route + " image alt")

        if src.startswith("/"):
            require(
                (DIST / src.lstrip("/")).is_file(),
                "Missing image: " + src
            )

    for link in page.links:
        if link.startswith("/products/"):
            require(
                (DIST / link.strip("/") / "index.html").is_file(),
                "Broken product link: " + link
            )

    products += 1
    print("PASS:", route)

endpoint = b"https://formspree.io/f/mjgdjyjw"

require(
    any(endpoint in p.read_bytes()
        for p in (DIST / "assets").rglob("*.js")),
    "Formspree endpoint missing"
)

print("\n=== IMAGE PERFORMANCE BUDGET ===")

warnings = 0

for path in sorted((DIST / "images").rglob("*")):
    if path.is_file() and path.suffix.lower() in {
        ".jpg", ".jpeg", ".png", ".webp", ".avif"
    }:
        if path.stat().st_size > 350 * 1024:
            print("WARNING: Oversized image:", path.name)
            warnings += 1

print("Image budget warnings:", warnings)
print("PRODUCT PAGES VERIFIED:", products)
print("SITEMAP URLS VERIFIED:", len(urls))
print("CANONICAL DOMAIN: PASSED")
print("METADATA AND JSON-LD: PASSED")
print("PRODUCT NAVIGATION: PASSED")
print("FORMSPREE CONFIGURATION: PASSED")
print("AUTOMATED RELEASE VERIFICATION: PASSED")
