"""Sync package details from packages.md into the static HTML pages."""

from __future__ import annotations

import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "packages.md"

ICONS = {
    "surface": (
        '<svg class="depth" viewBox="0 0 56 56" aria-hidden="true">'
        '<path d="M28 33 50 43 28 53 6 43z"/>'
        '<path d="M28 23 50 33 28 43 6 33z"/>'
        '<path d="M28 13 50 23 28 33 6 23z"/>'
        '<path class="on" d="M28 3 50 13 28 23 6 13z"/>'
        "</svg>"
    ),
    "deep": (
        '<svg class="depth" viewBox="0 0 56 56" aria-hidden="true">'
        '<path class="on" d="M28 33 50 43 28 53 6 43z"/>'
        '<path class="on" d="M28 23 50 33 28 43 6 33z"/>'
        '<path class="on" d="M28 13 50 23 28 33 6 23z"/>'
        '<path class="on" d="M28 3 50 13 28 23 6 13z"/>'
        "</svg>"
    ),
    "fix": (
        '<svg class="depth" viewBox="0 0 56 56" aria-hidden="true">'
        '<path class="on" d="M28 33 50 43 28 53 6 43z"/>'
        '<path class="on" d="M28 23 50 33 28 43 6 33z"/>'
        '<path class="on" d="M28 13 50 23 28 33 6 23z"/>'
        '<path class="on" d="M28 3 50 13 28 23 6 13z"/>'
        '<circle class="tag" cx="45" cy="45" r="10"/>'
        '<path class="sign" d="m40.5 45.5 3 3 6-6.5"/>'
        "</svg>"
    ),
    "loop": (
        '<svg class="depth" viewBox="0 0 56 56" aria-hidden="true">'
        '<path d="M28 33 50 43 28 53 6 43z"/>'
        '<path d="M28 23 50 33 28 43 6 33z"/>'
        '<path d="M28 13 50 23 28 33 6 23z"/>'
        '<path class="on" d="M28 3 50 13 28 23 6 13z"/>'
        '<circle class="tag" cx="45" cy="45" r="10"/>'
        '<path class="sign" d="M49.5 44a5 5 0 0 0-9-1.500m0-2.5v2.700h2.700M40.500 46a5 5 0 0 0 9 1.500m0 2.5v-2.700h-2.700"/>'
        "</svg>"
    ),
}


def esc(text: str) -> str:
    return html.escape(text, quote=False)


def attr(text: str) -> str:
    return html.escape(text, quote=True)


def parse_table(lines: list[str]) -> tuple[list[str], list[list[str]]]:
    rows: list[list[str]] = []
    for raw in lines:
        line = raw.strip()
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        if all(re.fullmatch(r":?-+:?", c) for c in cells):
            continue
        rows.append(cells)

    if len(rows) < 2:
        raise ValueError("Comparison table must have a header row and at least one data row.")

    headers = rows[0]
    col_count = len(headers)
    data_rows = rows[1:]
    for row in data_rows:
        if len(row) != col_count:
            raise ValueError(f"Comparison row has {len(row)} columns, expected {col_count}: {row}")
    return headers, data_rows


def parse_package(title: str, lines: list[str]) -> dict:
    fields: dict[str, str] = {}
    includes: list[str] = []
    in_includes = False

    for raw in lines:
        line = raw.strip()
        if not line or line == "---":
            continue
        if in_includes:
            if line.startswith("- "):
                includes.append(line[2:].strip())
                continue
            in_includes = False
        if re.fullmatch(r"includes\s*:", line, re.IGNORECASE):
            in_includes = True
            continue
        if ":" in line:
            key, val = line.split(":", 1)
            fields[key.strip().lower()] = val.strip()
            continue
        raise ValueError(f"Could not parse line in package '{title}': {line}")

    pkg_id = fields.get("id", "")
    icon = fields.get("icon", "")
    description = fields.get("description", "")
    summary = fields.get("summary") or description
    need = fields.get("what we need", "")
    price = fields.get("price", "")

    if not re.fullmatch(r"[a-z0-9-]+", pkg_id):
        raise ValueError(f"Package '{title}' must have a URL-safe ID (letters, numbers, hyphens). Got: '{pkg_id}'")
    if icon not in ICONS:
        raise ValueError(f"Package '{title}' has unknown Icon '{icon}'. Choose from: {', '.join(ICONS)}")
    if not description:
        raise ValueError(f"Package '{title}' is missing Description.")
    if not need:
        raise ValueError(f"Package '{title}' is missing 'What we need'.")
    if not includes:
        raise ValueError(f"Package '{title}' must list at least one item under 'Includes:'.")

    return {
        "title": title,
        "id": pkg_id,
        "icon": icon,
        "price": price,
        "summary": summary,
        "description": description,
        "need": need,
        "includes": includes,
    }


def parse_packages_md(text: str) -> tuple[list[dict], tuple[list[str], list[list[str]]]]:
    sections: list[tuple[str, list[str]]] = []
    current_title: str | None = None
    current_lines: list[str] = []

    for line in text.splitlines():
        if line.startswith("## "):
            if current_title is not None:
                sections.append((current_title, current_lines))
            current_title = line[3:].strip()
            current_lines = []
        elif current_title is not None:
            current_lines.append(line)

    if current_title is not None:
        sections.append((current_title, current_lines))

    packages: list[dict] = []
    comparison: tuple[list[str], list[list[str]]] | None = None
    seen_ids: set[str] = set()

    for title, lines in sections:
        if title.lower() == "comparison":
            comparison = parse_table(lines)
        else:
            pkg = parse_package(title, lines)
            if pkg["id"] in seen_ids:
                raise ValueError(f"Duplicate package ID: '{pkg['id']}'")
            seen_ids.add(pkg["id"])
            packages.append(pkg)

    if not packages:
        raise ValueError("No package sections found in packages.md.")
    if comparison is None:
        raise ValueError("Missing '## Comparison' section in packages.md.")

    return packages, comparison


def render_cards(packages: list[dict]) -> str:
    lines = ['    <div class="wrap packs">']
    for p in packages:
        price_html = (
            f'<p class="price">{esc(p["price"])}</p>'
            if p["price"]
            else '<p class="price" hidden></p>'
        )
        lines.extend(
            [
                f'      <article id="{attr(p["id"])}">',
                '        <div class="head">',
                f'          {ICONS[p["icon"]]}',
                f'          <div><h3>{esc(p["title"])}</h3><p class="what">{esc(p["description"])}</p>{price_html}</div>',
                "        </div>",
                "        <ul>",
                *[f"          <li>{esc(item)}</li>" for item in p["includes"]],
                "        </ul>",
                f'        <p class="need"><b>What we need from you</b>{esc(p["need"])}</p>',
                f'        <a class="btn line" href="contact.html?package={attr(p["id"])}">Ask about this package</a>',
                "      </article>",
            ]
        )
    lines.append("    </div>")
    return "\n".join(lines)


def render_compare(headers: list[str], rows: list[list[str]]) -> str:
    head_cells = "".join(f'<th scope="col">{esc(h)}</th>' for h in headers[1:])
    lines = [
        "      <table>",
        f"        <thead><tr><td></td>{head_cells}</tr></thead>",
        "        <tbody>",
    ]
    for row in rows:
        cells = [f'<th scope="row">{esc(row[0])}</th>']
        for val in row[1:]:
            norm = val.lower()
            if norm in {"yes", "included", "✓"}:
                cells.append('<td><i></i><span class="said">Included</span></td>')
            elif norm in {"no", "not included", "-", ""}:
                cells.append('<td><span class="said">Not included</span></td>')
            else:
                cells.append(f"<td>{esc(val)}</td>")
        lines.append(f'          <tr>{"".join(cells)}</tr>')
    lines.extend(["        </tbody>", "      </table>"])
    return "\n".join(lines)


def render_pick(packages: list[dict]) -> str:
    lines = ['      <ul class="pick">']
    for p in packages:
        lines.append(
            f'        <li><a href="packages.html#{attr(p["id"])}">'
            f'{ICONS[p["icon"]]}'
            f'<div><h3>{esc(p["title"])}</h3><p>{esc(p["summary"])}</p></div>'
            "</a></li>"
        )
    lines.append("      </ul>")
    return "\n".join(lines)


def render_select(packages: list[dict]) -> str:
    options = ['<option value="Not sure yet">Not sure yet</option>']
    for p in packages:
        options.append(f'<option data-key="{attr(p["id"])}">{esc(p["title"])}</option>')
    return f'        <div><label for="f-pack">Package</label><select id="f-pack" name="package">{"".join(options)}</select></div>'


def replace_block(path: Path, name: str, content: str) -> bool:
    raw_bytes = path.read_bytes()
    raw = raw_bytes.decode("utf-8")
    newline = "\r\n" if "\r\n" in raw else "\n"

    start_tag = f"<!-- packages:{name}:start -->"
    end_tag = f"<!-- packages:{name}:end -->"
    pattern = re.compile(
        rf"([ \t]*{re.escape(start_tag)})\r?\n.*?\r?\n([ \t]*{re.escape(end_tag)})",
        re.DOTALL,
    )
    match = pattern.search(raw)
    if not match:
        raise ValueError(f"Markers '{start_tag}' / '{end_tag}' not found in {path.name}.")

    replacement = f"{match.group(1)}{newline}{content.replace(chr(10), newline)}{newline}{match.group(2)}"
    updated = raw[: match.start()] + replacement + raw[match.end() :]
    if updated == raw:
        return False
    path.write_bytes(updated.encode("utf-8"))
    return True


def main() -> int:
    if not DATA_FILE.exists():
        print(f"Error: {DATA_FILE.name} not found.", file=sys.stderr)
        return 1

    try:
        packages, (headers, rows) = parse_packages_md(DATA_FILE.read_text(encoding="utf-8"))
        changed = [
            replace_block(ROOT / "packages.html", "cards", render_cards(packages)),
            replace_block(ROOT / "packages.html", "compare", render_compare(headers, rows)),
            replace_block(ROOT / "index.html", "pick", render_pick(packages)),
            replace_block(ROOT / "contact.html", "select", render_select(packages)),
        ]
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    if any(changed):
        print("Synced packages from packages.md into packages.html, index.html, and contact.html.")
    else:
        print("Everything is already up to date.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
