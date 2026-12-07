"""Verify architecture documentation exists, follows the template, and stays <= 200 lines.

Usage:
    python scripts/doc_check.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs" / "architecture"
MAX_DOC_LINES = 200

REQUIRED_SECTIONS = [
    "## 1. What is this module?",
    "## 2. How is it coded? (Architecture & Logic)",
    "## 3. Where is it used?",
    "## 4. Connected Modules (Dependency Graph)",
    "## 5. Modification Impact Analysis",
    "## 6. Example Usage",
]

LOCATION_RE = re.compile(r"\*\*Location:\*\*\s*`([^`]+)`")


def check_doc_file(doc_path: Path) -> list[str]:
    errors: list[str] = []
    text = doc_path.read_text(encoding="utf-8")
    lines = text.splitlines()
    rel = doc_path.relative_to(ROOT)

    if len(lines) > MAX_DOC_LINES:
        errors.append(f"{rel}: {len(lines)} lines (max {MAX_DOC_LINES})")

    match = LOCATION_RE.search(text)
    if not match:
        errors.append(f"{rel}: missing **Location:** `...` header")
    else:
        target = ROOT / match.group(1)
        if not target.exists():
            errors.append(f"{rel}: Location path does not exist: {match.group(1)}")

    for section in REQUIRED_SECTIONS:
        if section not in text:
            errors.append(f"{rel}: missing section '{section}'")

    return errors


def main() -> int:
    if not DOCS_DIR.exists():
        print("docs/architecture/ not found yet; skipping.")
        return 0

    errors: list[str] = []
    for doc_path in sorted(DOCS_DIR.rglob("*.md")):
        errors.extend(check_doc_file(doc_path))

    if errors:
        print("Architecture doc check failed:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print("Architecture docs OK.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
