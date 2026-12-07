"""Security, API, and error-envelope tests for the FastAPI content engine."""

from __future__ import annotations

import json
import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.errors import PathForbiddenError
from app.core.security import safe_resolve
from app.main import create_app


@pytest.fixture()
def sample_data_root(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """Create a temporary DATA_ROOT with a generic sample folder + meta.json."""
    topic = tmp_path / "dsa" / "patterns" / "sample_pattern"
    prob = topic / "problems" / "sample_problem"
    (prob / "steps").mkdir(parents=True)

    (topic / "concepts.md").write_text("# Concepts\nGeneric concepts.", encoding="utf-8")
    (topic / "diagrams.mmd").write_text(
        "%% title: Flow\nflowchart LR\n  A --> B\n", encoding="utf-8"
    )
    (topic / "meta.json").write_text(
        json.dumps(
            {"schema_version": 1, "kind": "pattern", "id": "sample_pattern", "title": "Sample"}
        ),
        encoding="utf-8",
    )

    (prob / "problem.md").write_text("# Sample Problem\nFind max.", encoding="utf-8")
    (prob / "optimal.py").write_text("def solve():\n    return 1  # @step:init\n", encoding="utf-8")
    (prob / "steps" / "optimal.json").write_text(
        json.dumps(
            {
                "schema_version": 1,
                "input": {"arr": [1, 2]},
                "steps": [{"marker": "init", "state": {"i": 0}}],
            }
        ),
        encoding="utf-8",
    )
    (prob / "meta.json").write_text(
        json.dumps(
            {
                "schema_version": 1,
                "kind": "problem",
                "id": "sample_problem",
                "title": "Sample Problem",
                "approaches": [
                    {
                        "id": "optimal",
                        "label": "Optimal",
                        "complexity": {"time": "O(n)", "space": "O(1)"},
                        "files": {"python": "optimal.py"},
                        "trace": "steps/optimal.json",
                    }
                ],
                "docs": {
                    "problem": "problem.md",
                    "concepts": "../../concepts.md",
                    "diagrams": "../../diagrams.mmd",
                },
            }
        ),
        encoding="utf-8",
    )

    (tmp_path / "big.txt").write_bytes(b"x" * 2048)
    (tmp_path / "bad.exe").write_bytes(b"MZ")
    (tmp_path / "archive.zip").write_bytes(b"PK\x03\x04")

    monkeypatch.setenv("DATA_ROOT", str(tmp_path))
    monkeypatch.setenv("MAX_TEXT_BYTES", "1024")
    get_settings.cache_clear()
    return tmp_path


@pytest.fixture()
def client(sample_data_root: Path) -> TestClient:
    app = create_app()
    # Reset shared engine between tests so settings changes take effect.
    from app.api import content

    content._shared_engine = None
    return TestClient(app)


def test_health(client: TestClient) -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_tree_and_bundle_happy_path(client: TestClient) -> None:
    tree_resp = client.get("/api/tree/dsa/patterns")
    assert tree_resp.status_code == 200
    nodes = tree_resp.json()
    assert len(nodes) == 1
    assert nodes[0]["kind"] == "pattern"

    bundle_resp = client.get("/api/content/dsa/patterns/sample_pattern/problems/sample_problem")
    assert bundle_resp.status_code == 200
    assert "ETag" in bundle_resp.headers
    data = bundle_resp.json()
    assert data["kind"] == "problem"
    assert "optimal:python" in data["files"]["code"]
    assert "optimal" in data["files"]["traces"]
    assert "concepts" in data["files"]["markdown"]
    assert "diagrams" in data["files"]["mermaid"]


@pytest.mark.parametrize(
    "bad_path",
    [
        "../../etc/passwd",
        "%2e%2e/%2e%2e/etc/passwd",
        "%252e%252e/secret",
        "/etc/passwd",
        "C:\\Windows\\System32",
        "foo\x00bar",
    ],
)
def test_safe_resolve_blocks_traversal(sample_data_root: Path, bad_path: str) -> None:
    with pytest.raises(PathForbiddenError):
        safe_resolve(sample_data_root, bad_path)


def test_api_blocks_encoded_traversal(client: TestClient) -> None:
    resp = client.get("/api/content/%2e%2e/%2e%2e/etc/passwd")
    assert resp.status_code == 400
    assert resp.json()["error"]["code"] == "PATH_FORBIDDEN"


def test_symlink_escape_blocked(
    sample_data_root: Path, tmp_path_factory: pytest.TempPathFactory
) -> None:
    outside = tmp_path_factory.mktemp("outside") / "secret.txt"
    outside.write_text("top secret", encoding="utf-8")
    link = sample_data_root / "escape.txt"
    try:
        os.symlink(outside, link)
    except OSError:
        pytest.skip("Symlink creation requires elevated privileges on this Windows host.")
    with pytest.raises(PathForbiddenError):
        safe_resolve(sample_data_root, "escape.txt")


def test_missing_file_returns_404(client: TestClient) -> None:
    resp = client.get("/api/content/does_not_exist.txt")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "NOT_FOUND"


def test_oversize_file_returns_413(client: TestClient) -> None:
    resp = client.get("/api/content/big.txt")
    assert resp.status_code == 413
    assert resp.json()["error"]["code"] == "TOO_LARGE"


def test_unsupported_extension_returns_415(client: TestClient) -> None:
    resp = client.get("/api/content/bad.exe")
    assert resp.status_code == 415
    assert resp.json()["error"]["code"] == "UNSUPPORTED"


def test_binary_returns_metadata_only(client: TestClient) -> None:
    resp = client.get("/api/content/archive.zip")
    assert resp.status_code == 200
    body = resp.json()
    assert body["type"] == "binary"
    assert body["content"] is None
    assert body["download_url"] == "/api/content/archive.zip?download=1"
