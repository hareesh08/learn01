"""Validate all meta.json and steps/*.json files under data/ against JSON Schemas.

Usage:
    python scripts/content_validate.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
SCHEMAS_DIR = ROOT / "schemas"


def load_validator(schema_name: str) -> Draft202012Validator:
    schema_path = SCHEMAS_DIR / schema_name
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    return Draft202012Validator(schema)


def validate_file(path: Path, validator: Draft202012Validator) -> list[str]:
    errors: list[str] = []
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [f"{path.relative_to(ROOT)}: invalid JSON ({exc})"]

    for err in sorted(validator.iter_errors(payload), key=lambda e: list(e.path)):
        loc = ".".join(str(p) for p in err.path) or "<root>"
        errors.append(f"{path.relative_to(ROOT)} [{loc}]: {err.message}")
    return errors


def main() -> int:
    if not DATA_DIR.exists():
        print("data/ not found yet; skipping content validation.")
        return 0

    meta_validator = load_validator("meta.schema.json")
    trace_validator = load_validator("trace.schema.json")
    errors: list[str] = []

    for meta_path in sorted(DATA_DIR.rglob("meta.json")):
        errors.extend(validate_file(meta_path, meta_validator))
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        for approach in meta.get("approaches", []):
            for lang_file in approach.get("files", {}).values():
                if not (meta_path.parent / lang_file).exists():
                    errors.append(
                        f"{meta_path.relative_to(ROOT)}: missing code file '{lang_file}'"
                    )
            trace_rel = approach.get("trace")
            if trace_rel and not (meta_path.parent / trace_rel).exists():
                errors.append(
                    f"{meta_path.relative_to(ROOT)}: missing trace file '{trace_rel}'"
                )

    for trace_path in sorted(DATA_DIR.rglob("steps/*.json")):
        errors.extend(validate_file(trace_path, trace_validator))

    if errors:
        print("Content validation failed:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print("Content validation OK.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
