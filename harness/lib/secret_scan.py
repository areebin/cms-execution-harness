#!/usr/bin/env python3
"""Simple secret scanner for CMS harness.

This is not a replacement for gitleaks/trufflehog, but it gives a
stdlib-only baseline that blocks obvious mistakes.
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path
from typing import Iterable, List, Tuple

SKIP_DIRS = {
    ".git", "node_modules", "dist", "build", "coverage", ".next", ".turbo",
    "vendor", "__pycache__", ".venv", "venv", ".stryker-tmp", ".pnpm-store", "harness/reports"
}

SKIP_FILE_SUFFIXES = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".pdf", ".zip", ".gz",
    ".tar", ".tgz", ".woff", ".woff2", ".ttf", ".eot", ".mp4", ".mov"
}

PATTERNS: List[Tuple[str, re.Pattern[str]]] = [
    ("private_key", re.compile(r"-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----")),
    ("aws_access_key", re.compile(r"AKIA[0-9A-Z]{16}")),
    ("github_token", re.compile(r"gh[pousr]_[A-Za-z0-9_]{30,}")),
    ("slack_token", re.compile(r"xox[baprs]-[A-Za-z0-9-]{20,}")),
    ("jwt_like", re.compile(r"eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}")),
    ("generic_secret_assignment", re.compile(r"(?i)\b(secret|password|passwd|token|api[_-]?key)\b\s*[:=]\s*['\"]?([A-Za-z0-9_./+=-]{16,})")),
]

ALLOWED_EXAMPLE_VALUES = {
    "changeme", "change-me", "example", "example-secret", "placeholder",
    "your-secret-here", "dev-only", "test-only", "not-a-real-secret"
}


def is_skipped(path: Path, root: Path) -> bool:
    rel_parts = path.relative_to(root).parts
    joined = "/".join(rel_parts)
    if any(part in SKIP_DIRS for part in rel_parts):
        return True
    if joined.startswith("harness/reports"):
        return True
    if path.suffix.lower() in SKIP_FILE_SUFFIXES:
        return True
    return False


def is_env_file_violation(path: Path) -> bool:
    name = path.name
    if name in {".env.example", ".env.template", ".env.sample"}:
        return False
    if name.startswith(".env"):
        return True
    return False


def iter_files(root: Path) -> Iterable[Path]:
    for p in root.rglob("*"):
        if p.is_file() and not is_skipped(p, root):
            yield p


def scan_file(path: Path, root: Path) -> List[str]:
    findings: List[str] = []
    rel = path.relative_to(root)
    if is_env_file_violation(path):
        findings.append(f"{rel}: committed env file is not allowed")
        return findings
    try:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except Exception as e:
        return [f"{rel}: could not read file: {e}"]
    for i, line in enumerate(text.splitlines(), start=1):
        if "not-a-real-secret" in line or "example-secret" in line or "your-secret-here" in line:
            continue
        for name, pattern in PATTERNS:
            m = pattern.search(line)
            if not m:
                continue
            value = m.group(2).lower() if name == "generic_secret_assignment" and m.lastindex and m.lastindex >= 2 else ""
            if value in ALLOWED_EXAMPLE_VALUES:
                continue
            findings.append(f"{rel}:{i}: possible {name}")
    return findings


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    args = ap.parse_args()
    root = Path(args.root).resolve()
    all_findings: List[str] = []
    for file in iter_files(root):
        all_findings.extend(scan_file(file, root))
    if all_findings:
        print("Secret scan failed:")
        for f in all_findings[:200]:
            print(f"- {f}")
        if len(all_findings) > 200:
            print(f"... {len(all_findings) - 200} more findings")
        return 1
    print("Secret scan passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
