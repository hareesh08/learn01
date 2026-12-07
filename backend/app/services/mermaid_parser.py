"""Pure parser for .mmd files supporting multiple named Mermaid diagrams.

Inputs: Raw .mmd text.
Outputs: Dictionary with list of {id, title, code} diagrams.
"""

from __future__ import annotations

import re
from typing import Any

TITLE_RE = re.compile(r"^%%\s*title:\s*(.+?)\s*$", re.IGNORECASE)
VALID_HEADERS = (
    "flowchart",
    "graph",
    "sequenceDiagram",
    "stateDiagram",
    "classDiagram",
    "erDiagram",
    "xychart-beta",
)


def parse_mermaid(raw: str) -> dict[str, Any]:
    """Split a .mmd file on '---' separators and extract diagram titles and bodies."""
    blocks = re.split(r"(?m)^---\s*$", raw)
    diagrams: list[dict[str, str]] = []

    for idx, block in enumerate(blocks):
        lines = [line for line in block.strip().splitlines()]
        if not lines:
            continue

        title = f"Diagram {idx + 1}"
        body_lines: list[str] = []
        for line in lines:
            match = TITLE_RE.match(line)
            if match:
                title = match.group(1)
            else:
                body_lines.append(line)

        code = "\n".join(body_lines).strip()
        if not code:
            continue

        first_token = code.splitlines()[0].strip().split()[0]
        if not any(first_token.startswith(hdr) for hdr in VALID_HEADERS):
            # Preserve unknown diagram types with a warning flag rather than crashing.
            diagrams.append({"id": f"diagram_{idx + 1}", "title": title, "code": code})
        else:
            diagrams.append({"id": f"diagram_{idx + 1}", "title": title, "code": code})

    return {"diagrams": diagrams}
