"""Offline checks for Astro's generated site. Run after `npx astro build`."""
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import json
import xml.etree.ElementTree as ET

DIST = Path(__file__).resolve().parents[1] / 'dist'
SITE = 'https://webcoding.com.cn'


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.canonical = []
        self.languages = {}
        self.links = []
        self.in_title = False
        self.in_jsonld = False
        self.jsonld = []
        self.title = self.description = ''
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        href = attr.get('href', '')
        if tag == 'title':
            self.in_title = True
        elif tag == 'link' and attr.get('rel') == 'canonical':
            self.canonical.append(href)
        elif tag == 'link' and attr.get('rel') == 'alternate':
            self.languages[attr.get('hreflang')] = href
        elif tag == 'meta' and attr.get('name') == 'description':
            self.description = attr.get('content', '').strip()
        elif tag == 'a' and href:
            self.links.append(href)
        elif tag == 'script' and attr.get('type') == 'application/ld+json':
            self.in_jsonld = True
            self.jsonld.append('')

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        elif tag == 'script':
            self.in_jsonld = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data.strip()
        if self.in_jsonld:
            self.jsonld[-1] += data


def check_tools(paths):
    # A skipped tool can be absent from both the sitemap and the build.
    published = set()
    for file in (DIST.parent / 'src/tools').glob('*/meta.json'):
        if json.loads(file.read_text(encoding='utf-8')).get('status') == 'published':
            published.add(file.parent.name)
    for base in ('/tools/', '/en/tools/'):
        if base not in paths:
            yield f'Missing tool index: {base}'
            continue
        expected = {f'{base}{slug}/' for slug in published}
        built = {route for route in paths if route.startswith(base) and route != base}
        listed = {href for href in Page(paths[base]).links if href.startswith(base) and href != base}
        for route in sorted(expected ^ built):
            yield f'Tool metadata/build mismatch: {route}'
        for route in sorted(expected ^ listed):
            yield f'Tool metadata/index mismatch: {route}'


def main():
    errors = []
    paths = {}
    for page in DIST.rglob('index.html'):
        route = '/' + page.relative_to(DIST).as_posix()[:-len('index.html')]
        if not route.startswith('/preview/') and route != '/en/404/':
            paths[route] = page
    if '/' not in paths:
        raise SystemExit('Missing dist/index.html. Run npx astro build first.')
    errors.extend(check_tools(paths))
    locations = []
    for loc in ET.parse(DIST / 'sitemap-index.xml').findall('./{*}sitemap/{*}loc'):
        xml = ET.parse(DIST / Path(urlsplit(loc.text).path).name)
        locations.extend(node.text for node in xml.findall('./{*}url/{*}loc'))
    if len(set(locations)) != len(locations):
        errors.append('Duplicate Sitemap entries')
    for url in sorted(set(locations) ^ {SITE + p for p in paths}):
        errors.append(f'Sitemap/build mismatch: {url}')
    titles, descriptions = defaultdict(list), defaultdict(list)
    linked = set()
    for route, file in paths.items():
        page = Page(file)
        zh = route[3:] if route.startswith('/en/') else route
        if zh.startswith('/tools/') and zh != '/tools/':
            lang = 'zh-CN' if route == zh else 'en'
            try:
                entries = [json.loads(raw) for raw in page.jsonld]
            except json.JSONDecodeError as exc:
                errors.append(f'{route} invalid JSON-LD: {exc.msg}')
            else:
                if not any(isinstance(entry, dict) and entry.get('@type') == 'WebApplication'
                           and entry.get('url') == SITE + route and entry.get('inLanguage') == lang
                           and entry.get('description') == page.description for entry in entries):
                    errors.append(f'{route} missing or mismatched WebApplication schema')
        if page.canonical != [SITE + route]:
            errors.append(f'{route} incorrect canonical')
        for lang, path in [('zh-CN', zh), ('en', '/en' + zh)]:
            if page.languages.get(lang) != SITE + path or path not in paths:
                errors.append(f'{route} invalid alternate {lang}')
        if not page.title or not page.description:
            errors.append(f'{route} missing title or description')
        titles[page.title].append(route)
        descriptions[page.description].append(route)
        for href in page.links:
            url = urlsplit(urljoin(SITE + route, href))
            if url.netloc != urlsplit(SITE).netloc:
                continue
            target = unquote(url.path) or '/'
            if target != route:
                linked.add(target)
            if target not in paths and not (DIST / target.lstrip('/')).is_file():
                errors.append(f'{route} missing destination: {target}')
    for group in titles.values():
        if len(group) > 1:
            errors.append(f'Duplicate title: {group}')
    repeated = [group for group in descriptions.values() if len(group) > 1]
    orphans = sorted(set(paths) - linked)
    print(f'{len(paths)} pages; {len(locations)} sitemap URLs; {len(errors)} errors')
    print(f'Warnings: {len(repeated)} repeated description groups; {len(orphans)} pages without incoming links')
    for warning in repeated[:4] + orphans[:8]:
        print(warning)
    for error in sorted(set(errors))[:20]:
        print(error)
    return int(bool(errors))


if __name__ == '__main__':
    raise SystemExit(main())
