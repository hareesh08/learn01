"""Pure parser for Markdown files with optional front-matter and sections.

Inputs: Raw markdown string.
Outputs: Dictionary with frontmatter, body, and headings/sections.
"""

from __future__ import annotations

import re
from typing import Any

HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*$")


def parse_markdown(raw: str) -> dict[str, Any]:
    """Parse optional key:value front-matter and top-level sections from markdown."""
    frontmatter: dict[str, str] = {}
    body = raw

    if raw.startswith("---\n") or raw.startswith("---\r\n"):
        lines = raw.splitlines()
        end_idx = None
        for idx in range(1, len(lines)):
            if lines[idx].strip() == "---":
                end_idx = idx
                break
        if end_idx is not None:
            for fm_line in lines[1:end_idx]:
                if ":" in fm_line:
                    key, val = fm_line.split(":", 1)
                    frontmatter[key.strip()] = val.strip().strip('"').strip("'")
            body = "\n".join(lines[end_idx + 1 :]).lstrip("\n")

    headings: list[dict[str, Any]] = []
    for line in body.splitlines():
        match = HEADING_RE.match(line)
        if match:
            headings.append({"level": len(match.group(1)), "title": match.group(2)})

    return {
        "frontmatter": frontmatter,
        "body": body,
        "headings": headings,
    }
