#!/usr/bin/env python3
"""Append AeroRoutes items that mention a SkyDex airline to a JSONL log.

Airline names come from window.AIRLINE_META in airline-data.js (commercialName
and fullName), plus a short alias list. Matching uses ASCII word boundaries so
short tokens such as ANA or KLM do not fire inside longer words. Two-letter
IATA codes are never searched: AA, CI, IT and similar strings are too noisy.

The hits file is append-only. Earlier lines are kept byte for byte. A feed
failure is logged and exits 0 without touching the file.
"""

from __future__ import annotations

import argparse
import contextlib
import html
import http.client
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEED_URL = "https://www.aeroroutes.com/eng?format=rss"
# 預設誠實標示自己。若來源因此擋掉，可用環境變數覆寫（例如改回瀏覽器字串）。
USER_AGENT = os.environ.get("ROUTE_WATCH_USER_AGENT") or (
    "SkyDex-route-watch (+https://github.com/Shao-t/-SkyDex-)"
)

# Headlines often shorten the commercial name. These are extra phrases, not
# IATA codes. Aliases shorter than 3 characters are ignored.
ALIASES: dict[str, list[str]] = {
    "JX": ["Starlux"],
    "MU": ["China Eastern"],
    "EY": ["Etihad"],
    "MF": ["Xiamen Airlines"],
    "TK": ["Turkish"],
    "CX": ["Cathay"],
    "KL": ["KLM"],
    "NH": ["All Nippon", "ANA"],
    "TG": ["Thai Airways"],
    "MM": ["Peach"],
}

# "THAI" in all caps is the Thai Airways brand. A case-insensitive "Thai"
# also matches Thai AirAsia, Thai Vietjet, and Thai Lion Air.
CASE_SENSITIVE_ALIASES: dict[str, list[str]] = {
    "TG": ["THAI"],
}

MIN_DERIVED_LEN = 4
MIN_ALIAS_LEN = 3
MAX_FEED_BYTES = 2 * 1024 * 1024


class FeedError(Exception):
    """The RSS feed could not be fetched or parsed. Not a local bug."""


class Airline:
    def __init__(self, code: str, phrases: list[tuple[str, bool]]) -> None:
        self.code = code
        self.phrases = phrases


def _skip_string(text: str, i: int) -> int:
    quote = text[i]
    i += 1
    while i < len(text):
        if text[i] == "\\":
            i += 2
            continue
        if text[i] == quote:
            return i + 1
        i += 1
    raise ValueError("unterminated string in airline-data.js")


def _matching_brace(text: str, open_at: int) -> int:
    depth = 0
    i = open_at
    while i < len(text):
        ch = text[i]
        if ch in ("'", '"', "`"):
            i = _skip_string(text, i)
            continue
        if text.startswith("//", i):
            end = text.find("\n", i)
            i = len(text) if end < 0 else end + 1
            continue
        if text.startswith("/*", i):
            end = text.find("*/", i + 2)
            if end < 0:
                raise ValueError("unterminated comment in airline-data.js")
            i = end + 2
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    raise ValueError("unclosed brace in airline-data.js")


def _extract_meta_block(text: str) -> str:
    marker = text.find("window.AIRLINE_META")
    if marker < 0:
        raise ValueError("window.AIRLINE_META not found in airline-data.js")
    brace = text.find("{", marker)
    if brace < 0:
        raise ValueError("AIRLINE_META has no object body")
    end = _matching_brace(text, brace)
    return text[brace : end + 1]


def _field(body: str, name: str) -> str | None:
    match = re.search(rf'\b{name}\s*:\s*"((?:\\.|[^"\\])*)"', body)
    if not match:
        match = re.search(rf"\b{name}\s*:\s*'((?:\\.|[^'\\])*)'", body)
    if not match:
        return None
    return match.group(1).replace("\\'", "'").replace('\\"', '"').replace("\\\\", "\\")


def load_airlines(path: Path) -> list[Airline]:
    block = _extract_meta_block(path.read_text(encoding="utf-8-sig"))
    airlines: list[Airline] = []
    seen_codes: set[str] = set()
    cursor = 0
    while True:
        match = re.search(r"([A-Z0-9]{2})\s*:\s*\{", block[cursor:])
        if not match:
            break
        code = match.group(1)
        open_at = cursor + match.end() - 1
        close_at = _matching_brace(block, open_at)
        body = block[open_at : close_at + 1]
        cursor = close_at + 1
        if code in seen_codes:
            continue
        seen_codes.add(code)

        phrases: list[tuple[str, bool]] = []
        used: set[tuple[str, bool]] = set()

        def add(raw: str | None, *, alias: bool, case_sensitive: bool) -> None:
            if not raw:
                return
            cleaned = " ".join(raw.split())
            if not cleaned:
                return
            floor = MIN_ALIAS_LEN if alias else MIN_DERIVED_LEN
            if len(cleaned) < floor:
                print(
                    f"warning: ignoring short pattern {cleaned!r} for {code}",
                    file=sys.stderr,
                )
                return
            key = (cleaned if case_sensitive else cleaned.casefold(), case_sensitive)
            if key in used:
                return
            used.add(key)
            phrases.append((cleaned, case_sensitive))

        add(_field(body, "commercialName"), alias=False, case_sensitive=False)
        add(_field(body, "fullName"), alias=False, case_sensitive=False)
        for alias in ALIASES.get(code, []):
            add(alias, alias=True, case_sensitive=False)
        for alias in CASE_SENSITIVE_ALIASES.get(code, []):
            add(alias, alias=True, case_sensitive=True)
        if not phrases:
            print(f"warning: {code} has no usable names", file=sys.stderr)
            continue
        airlines.append(Airline(code, phrases))

    unknown = (set(ALIASES) | set(CASE_SENSITIVE_ALIASES)) - seen_codes
    for code in sorted(unknown):
        print(f"warning: alias for unknown airline {code}", file=sys.stderr)
    if not airlines:
        raise ValueError("no airlines parsed from AIRLINE_META")
    return airlines


def _compile_phrase(phrase: str, case_sensitive: bool) -> re.Pattern[str]:
    parts = [re.escape(part) for part in phrase.split()]
    body = r"\s+".join(parts)
    flags = 0 if case_sensitive else re.IGNORECASE
    return re.compile(rf"(?<![A-Za-z0-9]){body}(?![A-Za-z0-9])", flags)


def compile_matchers(airlines: list[Airline]) -> list[tuple[str, list[re.Pattern[str]]]]:
    return [
        (airline.code, [_compile_phrase(phrase, sensitive) for phrase, sensitive in airline.phrases])
        for airline in airlines
    ]


def match_codes(text: str, matchers: list[tuple[str, list[re.Pattern[str]]]]) -> list[str]:
    found: list[str] = []
    for code, patterns in matchers:
        if any(pattern.search(text) for pattern in patterns):
            found.append(code)
    return found


def strip_html(value: str) -> str:
    text = re.sub(r"(?is)<(script|style)\b.*?>.*?</\1>", " ", value)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = html.unescape(text).replace("\xa0", " ")
    return re.sub(r"\s+", " ", text).strip()


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def _child_text(item, name: str) -> str:
    for child in item:
        if _local(child.tag) != name:
            continue
        if child.text and child.text.strip():
            return child.text.strip()
        href = child.attrib.get("href", "").strip()
        if href:
            return href
    return ""


def parse_items(payload: bytes) -> list[dict[str, str]]:
    # DTD/實體宣告可用來做實體展開攻擊；RSS 不需要它們。
    # NUL byte 代表 UTF-16/32，會讓下面的位元組比對失效，一併拒絕。
    lowered = payload.lower()
    if b"\x00" in payload or b"<!doctype" in lowered or b"<!entity" in lowered:
        raise FeedError("refusing XML with DOCTYPE/ENTITY or non-UTF-8 compatible encoding")
    try:
        root = ET.fromstring(payload)
    except ET.ParseError as exc:
        raise FeedError(f"not valid RSS/XML: {exc}") from exc
    items: list[dict[str, str]] = []
    for element in root.iter():
        if _local(element.tag) != "item":
            continue
        link = _child_text(element, "link")
        if not link.startswith(("http://", "https://")):
            guid = _child_text(element, "guid")
            if guid.startswith(("http://", "https://")):
                link = guid
        if not link.startswith(("http://", "https://")):
            title = _child_text(element, "title")
            print(f"warning: dropping item without an http(s) link: {title!r}", file=sys.stderr)
            continue
        items.append(
            {
                "title": _child_text(element, "title"),
                "link": link,
                "pubDate": _child_text(element, "pubDate") or _child_text(element, "date"),
                "description": strip_html(_child_text(element, "description")),
            }
        )
    return items


def fetch_feed(url: str) -> bytes:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            status = getattr(response, "status", 200)
            if status != 200:
                raise FeedError(f"HTTP {status} from {url}")
            payload = response.read(MAX_FEED_BYTES + 1)
            if len(payload) > MAX_FEED_BYTES:
                raise FeedError(f"feed from {url} is larger than {MAX_FEED_BYTES} bytes")
            if url.startswith("https://") and not response.geturl().startswith("https://"):
                raise FeedError(f"{url} redirected to a non-https URL")
            return payload
    except FeedError:
        raise
    except (urllib.error.URLError, TimeoutError, OSError, http.client.HTTPException) as exc:
        raise FeedError(f"{url}: {exc}") from exc


def _parse_pubdate(value: str) -> datetime | None:
    if not value:
        return None
    try:
        parsed = parsedate_to_datetime(value)
    except (TypeError, ValueError, OverflowError):
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def load_seen(path: Path) -> set[str]:
    seen: set[str] = set()
    if not path.exists():
        return seen
    for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            print(f"warning: unreadable hits line {lineno}; leaving it in place", file=sys.stderr)
            continue
        link = obj.get("link") if isinstance(obj, dict) else None
        if isinstance(link, str) and link.strip():
            seen.add(link.strip())
    return seen


def select_new(
    items: list[dict[str, str]],
    seen: set[str],
    matchers: list[tuple[str, list[re.Pattern[str]]]],
    now: str,
) -> list[dict[str, object]]:
    """Return new hits, oldest publication date first."""
    ordered = list(enumerate(items))
    ordered.reverse()

    def sort_key(pair: tuple[int, dict[str, str]]) -> tuple[int, float, int]:
        index, item = pair
        parsed = _parse_pubdate(item.get("pubDate", ""))
        if parsed is None:
            return (1, 0.0, index)
        return (0, parsed.timestamp(), index)

    ordered.sort(key=sort_key)
    hits: list[dict[str, object]] = []
    for _, item in ordered:
        link = item.get("link", "").strip()
        title = item.get("title", "")
        description = item.get("description", "")
        codes = match_codes(f"{title}\n{description}", matchers)
        if not link:
            if codes:
                print(f"warning: matched item has no link, skipping: {title}", file=sys.stderr)
            continue
        if link in seen or not codes:
            continue
        seen.add(link)
        hits.append(
            {
                "title": title,
                "link": link,
                "pubDate": item.get("pubDate", ""),
                "airlines": codes,
                "first_seen": now,
            }
        )
    return hits


def append_hits(path: Path, hits: list[dict[str, object]]) -> None:
    """Add hits without rewriting earlier bytes.

    The previous file is copied and the new lines are added, then the result
    replaces the old path. A crash before the replace leaves the old file.
    """
    if not hits:
        return
    blob = "".join(json.dumps(hit, ensure_ascii=False) + "\n" for hit in hits).encode("utf-8")
    path.parent.mkdir(parents=True, exist_ok=True)
    existing = path.read_bytes() if path.exists() else b""
    if existing and not existing.endswith(b"\n"):
        existing += b"\n"
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_bytes(existing + blob)
    os.replace(temporary, path)


def write_github_output(new_count: int) -> None:
    output = os.environ.get("GITHUB_OUTPUT")
    if not output:
        return
    with open(output, "a", encoding="utf-8") as handle:
        handle.write(f"new_count={new_count}\n")


def _where(title: str, description: str, codes: list[str], matchers) -> str:
    in_title = set(match_codes(title, matchers))
    in_description = set(match_codes(description, matchers))
    parts: list[str] = []
    for code in codes:
        places = []
        if code in in_title:
            places.append("title")
        if code in in_description:
            places.append("description")
        parts.append(f"{code} ({'+'.join(places) or 'text'})")
    return ", ".join(parts)


def log_hits(
    hits: list[dict[str, object]],
    items: list[dict[str, str]],
    matchers,
) -> None:
    by_link = {item["link"]: item for item in items}
    for hit in hits:
        item = by_link.get(str(hit["link"]), {})
        codes = list(hit["airlines"])
        where = _where(str(item.get("title", hit["title"])), str(item.get("description", "")), codes, matchers)
        print(f"[{', '.join(codes)}] {hit['title']}")
        print(f"    matched: {where}")
        print(f"    pubDate: {hit['pubDate']}")
        print(f"    {hit['link']}")


def scan(airline_data: Path, hits_path: Path, feed_url: str) -> int:
    try:
        airlines = load_airlines(airline_data)
    except (OSError, ValueError) as exc:
        print(f"could not read airlines: {exc}", file=sys.stderr)
        return 1
    matchers = compile_matchers(airlines)
    print(f"airlines: {len(airlines)} ({' '.join(airline.code for airline in airlines)})")
    try:
        items = parse_items(fetch_feed(feed_url))
    except FeedError as exc:
        print(f"feed fetch failed: {exc}", file=sys.stderr)
        # GitHub Actions 註解（仍 exit 0）
        message = str(exc).replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
        print(f"::warning title=AeroRoutes feed::feed fetch failed: {message}")
        write_github_output(0)
        return 0
    print(f"feed items: {len(items)}")
    seen = load_seen(hits_path)
    before = len(seen)
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    hits = select_new(items, seen, matchers, now)
    append_hits(hits_path, hits)
    print(f"new: {len(hits)}")
    print(f"already recorded: {before}")
    log_hits(hits, items, matchers)
    write_github_output(len(hits))
    return 0


def self_test(airline_data: Path) -> int:
    failed = 0

    def check(condition: bool, message: str) -> None:
        nonlocal failed
        if not condition:
            failed += 1
            print(f"FAIL {message}", file=sys.stderr)

    airlines = load_airlines(airline_data)
    codes = [airline.code for airline in airlines]
    required = ["JX", "BR", "CI", "MU", "GK", "EY", "IT", "KE", "MF", "TK", "CX", "AF", "KL", "NH", "VN", "TG", "AA", "MM"]
    check(set(required) <= set(codes), f"missing airlines: {set(required) - set(codes)}")
    for code in set(ALIASES) | set(CASE_SENSITIVE_ALIASES):
        check(code in codes, f"alias target {code} not in AIRLINE_META")
    matchers = compile_matchers(airlines)

    cases = [
        ("STARLUX Airlines NS26 Taipei network", ["JX"]),
        ("Starlux adds Taichung", ["JX"]),
        ("EVA Air resumes Seattle", ["BR"]),
        ("China Airlines adjusts Taipei – Frankfurt", ["CI"]),
        ("China Eastern Airlines adds Qingdao", ["MU"]),
        ("China Eastern Adds Shanghai flights", ["MU"]),
        ("China Southern Adds A321neo flights", []),
        ("Jetstar Japan domestic increase", ["GK"]),
        ("Jetstar Airways Australia network", []),
        ("Etihad Airways NS27 Abu Dhabi", ["EY"]),
        ("Etihad NS26 network update", ["EY"]),
        ("Tigerair Taiwan Kaohsiung charters", ["IT"]),
        ("Korean Air Seoul capacity", ["KE"]),
        ("XiamenAir Xiamen – Amsterdam", ["MF"]),
        ("Xiamen Airlines adds Qingdao", ["MF"]),
        ("Turkish Airlines expands Tashkent", ["TK"]),
        ("Cathay Pacific Maintains Madrid", ["CX"]),
        ("Cathay adds Harbin", ["CX"]),
        ("Air France-KLM group update", ["AF", "KL"]),
        ("Air France Tentatively Lists A319", ["AF"]),
        ("KLM adds Amsterdam flights", ["KL"]),
        ("All Nippon Airways Haneda slots", ["NH"]),
        ("ANA NS26 international network", ["NH"]),
        ("BANANA and PANAMA are not the airline", []),
        ("evaluation of an advantage fare", []),
        ("Vietnam Airlines Hanoi – London", ["VN"]),
        ("Thai Airways International resumes", ["TG"]),
        ("Thai Airways resumes Phuket", ["TG"]),
        ("THAI resumes London", ["TG"]),
        ("Thai AirAsia launches Osaka", []),
        ("Thai Vietjet and Thai Lion Air", []),
        ("Thailand demand remains strong", []),
        ("American Airlines Dallas expansion", ["AA"]),
        ("extra AA miles on AAdvantage", []),
        ("switching to Turkish Airlines 737-800", ["TK"]),
        ("Peach Aviation adds Osaka Kansai – Taipei", ["MM"]),
        ("Peach adds Narita – Seoul Incheon", ["MM"]),
        ("peach aviation NS27 domestic network", ["MM"]),
        ("Peachtree Airlines resumes service", []),
    ]
    for text, want in cases:
        got = match_codes(text, matchers)
        check(got == want, f"{text!r}: got {got}, want {want}")

    sample = b"""<?xml version="1.0"?>
<rss version="2.0"><channel>
<item>
  <title>Cathay Pacific Adds Harbin Service in 1Q27</title>
  <link>https://example.com/cx</link>
  <pubDate>Fri, 04 Dec 2026 09:00:34 +0000</pubDate>
  <description><![CDATA[<p>Cathay Pacific opens <strong>Hong Kong</strong>.</p>]]></description>
</item>
<item>
  <title>AJet Adds Ankara - Samarkand in NS27</title>
  <link>https://example.com/vf</link>
  <pubDate>Fri, 04 Dec 2026 23:00:32 +0000</pubDate>
  <description>switching to &amp; Turkish Airlines 737-800</description>
</item>
<item>
  <title>No covered airline</title>
  <link>https://example.com/no</link>
  <pubDate>Fri, 04 Dec 2026 12:00:00 +0000</pubDate>
  <description>Thailand, BANANA, and AA miles</description>
</item>
</channel></rss>
"""
    parsed = parse_items(sample)
    check(len(parsed) == 3, f"parsed {len(parsed)} items")
    check(
        "Cathay Pacific opens" in parsed[0]["description"] and "Hong Kong" in parsed[0]["description"],
        parsed[0]["description"],
    )
    for bad in (b'<!DOCTYPE rss><rss/>', b'<!ENTITY x "y"><rss/>', "<rss/>".encode("utf-16")):
        try:
            parse_items(bad)
            check(False, f"accepted unsafe XML {bad[:20]!r}")
        except FeedError:
            pass

    unsafe = parse_items(b"<rss><item><title>KLM</title><link>javascript:alert(1)</link></item></rss>")
    check(unsafe == [], f"non-http link kept: {unsafe}")

    check(main(["--feed", "http://example.com/rss"]) == 2, "--feed accepted http")

    for source in (
        "{ // } '\n a: 1 }",
        "{ /* } \" */ a: 1 }",
        "{ a: `}${x}` }",
        "{ a: 'http://x' }",
    ):
        check(_matching_brace(source, 0) == len(source) - 1, f"brace matching failed: {source!r}")

    import tempfile

    with tempfile.TemporaryDirectory() as directory:
        hits_path = Path(directory) / "hits.jsonl"
        first = select_new(parsed, set(), matchers, "2026-12-06T00:00:00Z")
        check([hit["link"] for hit in first] == ["https://example.com/cx", "https://example.com/vf"], str(first))
        check(first[0]["airlines"] == ["CX"] and first[1]["airlines"] == ["TK"], str(first))
        append_hits(hits_path, first)
        preserved = hits_path.read_bytes()
        again = select_new(parsed, load_seen(hits_path), matchers, "2026-12-06T01:00:00Z")
        append_hits(hits_path, again)
        check(again == [], "duplicate links were appended")
        check(hits_path.read_bytes() == preserved, "second run rewrote the hits file")

        partial = select_new(
            [
                {
                    "title": "KLM adds a route",
                    "link": "https://example.com/kl",
                    "pubDate": "Sat, 05 Dec 2026 00:00:00 +0000",
                    "description": "",
                }
            ],
            load_seen(hits_path),
            matchers,
            "2026-12-06T02:00:00Z",
        )
        append_hits(hits_path, partial)
        updated = hits_path.read_bytes()
        check(updated.startswith(preserved), "earlier hits were not kept as a prefix")
        check(updated.count(b"\n") == preserved.count(b"\n") + 1, "expected exactly one new line")

        broken = Path(directory) / "missing-feed.jsonl"
        broken.write_text('{"link":"https://example.com/keep","title":"stay"}\n', encoding="utf-8")
        before = broken.read_bytes()
        print("checking that a refused feed leaves the hits file untouched")
        # 攔住 stdout，避免故意失敗的測試在 Actions 上產生假的 ::warning::
        with contextlib.redirect_stdout(io.StringIO()) as captured:
            status = scan(airline_data, broken, "http://127.0.0.1:9/rss")
        check("::warning" in captured.getvalue(), "feed failure did not emit a workflow warning")
        check(status == 0, f"feed failure exited {status}")
        check(broken.read_bytes() == before, "feed failure modified the hits file")

    if failed:
        print(f"{failed} self-test failure(s)", file=sys.stderr)
        return 1
    print("self-test ok")
    return 0


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Append matching AeroRoutes items to a JSONL log.")
    parser.add_argument("--airline-data", type=Path, default=Path("airline-data.js"))
    parser.add_argument("--hits", type=Path, default=Path("data/aeroroutes-hits.jsonl"))
    parser.add_argument("--feed", default=FEED_URL)
    parser.add_argument("--self-test", action="store_true")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    try:
        sys.stdout.reconfigure(line_buffering=True)
    except (AttributeError, OSError):
        pass
    args = parse_args(sys.argv[1:] if argv is None else argv)
    # self-test 直接呼叫 scan() 使用本機 http 位址，不經過下面的命令列限制。
    if args.self_test:
        return self_test(args.airline_data)
    if not args.feed.startswith("https://"):
        print("--feed must start with https://", file=sys.stderr)
        return 2
    return scan(args.airline_data, args.hits, args.feed)


if __name__ == "__main__":
    sys.exit(main())
