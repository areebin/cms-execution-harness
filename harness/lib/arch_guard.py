#!/usr/bin/env python3
"""Architecture boundary checker for CMS MVP.

Covers high-value rules from the CMS docs:
- Backend Hexagonal Architecture boundaries.
- Frontend Reactive Architecture boundaries.

This checker intentionally uses simple static analysis so it can run anywhere.
Use ESLint/dependency-cruiser/ts-arch later for deeper enforcement.
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path
from typing import Iterable, List, Optional, Tuple

TS_EXTS = {".ts", ".tsx", ".mts", ".cts"}
IMPORT_RE = re.compile(r"(?:import\s+(?:type\s+)?(?:[^'\"]+\s+from\s+)?|export\s+[^'\"]+\s+from\s+|require\()(['\"])([^'\"]+)\1")


def iter_ts_files(root: Path) -> Iterable[Path]:
    skip_parts = {"node_modules", "dist", "build", "coverage", ".next", ".turbo", "generated", ".stryker-tmp"}
    for p in root.rglob("*"):
        if p.is_file() and p.suffix in TS_EXTS and not any(part in skip_parts for part in p.parts):
            yield p


def import_to_path(file: Path, spec: str) -> Optional[Path]:
    if not spec.startswith("."):
        return None
    base = (file.parent / spec).resolve()
    candidates = [base, base.with_suffix(".ts"), base.with_suffix(".tsx"), base / "index.ts", base / "index.tsx"]
    for c in candidates:
        if c.exists():
            return c
    return base


def module_name_from_backend(path: Path) -> Optional[str]:
    parts = path.parts
    if "modules" in parts:
        idx = parts.index("modules")
        if idx + 1 < len(parts):
            return parts[idx + 1]
    return None


def feature_name_from_frontend(path: Path) -> Optional[str]:
    parts = path.parts
    if "features" in parts:
        idx = parts.index("features")
        if idx + 1 < len(parts):
            return parts[idx + 1]
    return None


def is_under(path: Path, *names: str) -> bool:
    parts = path.parts
    return any(name in parts for name in names)


def is_presentational_component(path: Path) -> bool:
    if path.suffix != ".tsx":
        return False
    parts = path.parts
    if "components" not in parts:
        return False
    name = path.name.lower()
    container_markers = ["page", "container", "provider", "route"]
    return not any(marker in name for marker in container_markers)


def scan_file(path: Path, root: Path) -> List[str]:
    findings: List[str] = []
    rel = path.relative_to(root)
    try:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except Exception as e:
        return [f"{rel}: could not read file: {e}"]

    backend = "cms-api" in path.parts or "backend" in path.parts
    frontend = "cms-web" in path.parts or "frontend" in path.parts

    imports: List[Tuple[str, Optional[Path]]] = []
    for m in IMPORT_RE.finditer(text):
        spec = m.group(2)
        imports.append((spec, import_to_path(path, spec)))

    if backend:
        # Domain must be pure.
        if "domain" in path.parts:
            banned_external = ["@nestjs/", "express", "fastify", "prisma", "@prisma/", "aws-sdk", "@aws-sdk/", "http", "axios"]
            for spec, resolved in imports:
                if any(spec.startswith(b) or spec == b for b in banned_external):
                    findings.append(f"{rel}: domain imports external/framework dependency '{spec}'")
                if "/adapters/" in spec or "/application/" in spec or spec.startswith("../adapters") or spec.startswith("../application"):
                    findings.append(f"{rel}: domain imports inward-forbidden layer '{spec}'")
                if resolved and ("adapters" in resolved.parts or "application" in resolved.parts):
                    findings.append(f"{rel}: domain imports {resolved.relative_to(root)}")

        # Application must not import adapters.
        if "application" in path.parts:
            for spec, resolved in imports:
                if "/adapters/" in spec or spec.startswith("../adapters") or (resolved and "adapters" in resolved.parts):
                    findings.append(f"{rel}: application imports adapter '{spec}'")

        # Inbound adapters must not directly import outbound adapters.
        if "adapters" in path.parts and "in" in path.parts:
            for spec, resolved in imports:
                if resolved and "adapters" in resolved.parts and "out" in resolved.parts:
                    findings.append(f"{rel}: inbound adapter imports outbound adapter '{spec}'")

        # Cross-module internals.
        source_module = module_name_from_backend(path)
        for spec, resolved in imports:
            target_module = module_name_from_backend(resolved) if resolved else None
            if source_module and target_module and source_module != target_module:
                allowed = resolved and "ports" in resolved.parts and "in" in resolved.parts
                if not allowed:
                    findings.append(f"{rel}: cross-module internal import from {target_module}: '{spec}'")

    if frontend:
        # design-system cannot depend on app/shared/features.
        if "design-system" in path.parts:
            for spec, resolved in imports:
                if resolved and any(part in resolved.parts for part in ["features", "shared", "app"]):
                    # token imports inside design-system are fine.
                    if "tokens" not in resolved.parts:
                        findings.append(f"{rel}: design-system imports outside dependency '{spec}'")

        # shared cannot import features.
        if "shared" in path.parts:
            for spec, resolved in imports:
                if resolved and "features" in resolved.parts:
                    findings.append(f"{rel}: shared imports feature dependency '{spec}'")

        # feature A cannot import feature B internals.
        source_feature = feature_name_from_frontend(path)
        for spec, resolved in imports:
            target_feature = feature_name_from_frontend(resolved) if resolved else None
            if source_feature and target_feature and source_feature != target_feature:
                findings.append(f"{rel}: feature '{source_feature}' imports feature '{target_feature}' internals via '{spec}'")

        # Presentational components cannot call hooks/stores/side-effects directly.
        if is_presentational_component(path):
            for spec, resolved in imports:
                lowered = spec.lower()
                if "hooks/" in lowered or ".hook" in lowered or "stores/" in lowered or "store" in lowered:
                    findings.append(f"{rel}: presentational component imports hook/store '{spec}'")
            direct_effects = ["fetch(", "localStorage.", "sessionStorage.", "setTimeout(", "setInterval("]
            for marker in direct_effects:
                if marker in text:
                    findings.append(f"{rel}: presentational component uses side-effect API '{marker}'")

    return findings


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    args = ap.parse_args()
    root = Path(args.root).resolve()
    findings: List[str] = []
    for file in iter_ts_files(root):
        findings.extend(scan_file(file.resolve(), root))
    if findings:
        print("Architecture guard failed:")
        for f in findings[:300]:
            print(f"- {f}")
        if len(findings) > 300:
            print(f"... {len(findings) - 300} more findings")
        return 1
    print("Architecture guard passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
