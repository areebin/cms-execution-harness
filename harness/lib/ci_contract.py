#!/usr/bin/env python3
"""CI contract checker for CMS MVP."""
from __future__ import annotations

import argparse
from pathlib import Path
from typing import List


def require_text(text: str, needle: str, label: str, findings: List[str]) -> None:
    if needle not in text:
        findings.append(f"{label} must contain: {needle}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    args = parser.parse_args()
    root = Path(args.root).resolve()

    workflow = root / ".github" / "workflows" / "harness-ci.yml"
    template = root / ".github" / "pull_request_template.md"
    findings: List[str] = []

    if not workflow.exists():
        findings.append("Missing .github/workflows/harness-ci.yml")
    else:
        workflow_text = workflow.read_text(encoding="utf-8")
        require_text(workflow_text, "pull_request:", "CI workflow", findings)
        require_text(workflow_text, "python harness/runner.py run all", "CI workflow", findings)
        require_text(workflow_text, "actions/upload-artifact", "CI workflow", findings)
        require_text(workflow_text, "harness/reports/latest.md", "CI workflow", findings)
        if "secrets." in workflow_text:
            findings.append("CI workflow must not require repository secrets for PR quality gates.")

    if not template.exists():
        findings.append("Missing .github/pull_request_template.md")
    else:
        template_text = template.read_text(encoding="utf-8")
        for required in [
            "Requirement IDs",
            "Test evidence",
            "Sensor results",
            "Risk",
            "harness/reports/latest.md",
        ]:
            require_text(template_text, required, "PR template", findings)

    if findings:
        print("CI contract check failed:")
        for finding in findings:
            print(f"- {finding}")
        return 1

    print("CI contract check passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
