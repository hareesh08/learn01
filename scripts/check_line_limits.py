"""Check line-count limits across backend (.py <= 350) and frontend (.ts/.tsx <= 1000).

Usage:
    python scripts/check_line_limits.py
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKEND_LIMIT = 350
FRONTEND_LIMIT = 1000

SKIP_DIRS = {
    ".venv",
    "node_modules",
    "dist",
    ".vite",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
}


def should_skip(path: Path) -> bool:
    return any(part in SKIP_DIRS for part in path.parts)


def check_tree(base: Path, extensions: tuple[str, ...], limit: int) -> list[str]:
    violations: list[str] = []
    if not base.exists():
        return violations
    for file_path in sorted(base.rglob("*")):
        if not file_path.is_file() or should_skip(file_path):
            continue
        if file_path.suffix not in extensions:
            continue
        line_count = len(file_path.read_text(encoding="utf-8").splitlines())
        if line_count > limit:
            rel = file_path.relative_to(ROOT)
            violations.append(f"{rel}: {line_count} lines (limit {limit})")
    return violations


def main() -> int:
    violations: list[str] = []
    violations.extend(check_tree(ROOT / "backend" / "app", (".py",), BACKEND_LIMIT))
    violations.extend(check_tree(ROOT / "frontend" / "src", (".ts", ".tsx"), FRONTEND_LIMIT))
    if violations:
        print("Line limit violations found:")
        for item in violations:
            print(f"  - {item}")
        return 1
    print("Line limits OK.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
