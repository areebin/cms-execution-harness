#!/usr/bin/env python3
"""Execution harness runner for CMS MVP.

Stdlib-only on purpose: it can run in a fresh repo with Python 3.10+.
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import re
import shlex
import subprocess
import sys
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple, Union

HARNESS_DIR = Path(__file__).resolve().parent
DEFAULT_ROOT = HARNESS_DIR.parent
CONFIG_PATH = HARNESS_DIR / "config" / "harness.config.json"
REPORTS_DIR = HARNESS_DIR / "reports"
EVENTS_PATH = REPORTS_DIR / "harness-events.jsonl"
LATEST_JSON = REPORTS_DIR / "latest.json"
LATEST_MD = REPORTS_DIR / "latest.md"


@dataclass
class StepResult:
    name: str
    status: str
    required: bool
    kind: str
    cwd: str
    command: Optional[str]
    duration_seconds: float
    stdout_tail: str = ""
    stderr_tail: str = ""
    reason: str = ""
    exit_code: Optional[int] = None


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def load_config() -> Dict[str, Any]:
    with CONFIG_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def tail(text: str, limit: int = 5000) -> str:
    text = text or ""
    return text[-limit:]


def append_event(event: Dict[str, Any]) -> None:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    with EVENTS_PATH.open("a", encoding="utf-8") as f:
        f.write(json.dumps(event, ensure_ascii=False) + "\n")


def repo_path(root: Path, rel: str) -> Path:
    return (root / rel).resolve()


def command_is_blocked(cmd: str, patterns: List[str]) -> Tuple[bool, str]:
    normalized = " ".join(cmd.strip().split())
    for pattern in patterns:
        if re.search(pattern, normalized, flags=re.IGNORECASE):
            return True, pattern
    return False, ""


def command_exists(name: str) -> bool:
    from shutil import which
    return which(name) is not None


def read_package_scripts(package_json: Path) -> Dict[str, str]:
    try:
        data = json.loads(package_json.read_text(encoding="utf-8"))
        scripts = data.get("scripts", {})
        if isinstance(scripts, dict):
            return {str(k): str(v) for k, v in scripts.items()}
    except Exception:
        return {}
    return {}


def package_runner(cwd: Path) -> str:
    if (cwd / "pnpm-lock.yaml").exists() or command_exists("pnpm"):
        return "pnpm"
    if (cwd / "yarn.lock").exists() and command_exists("yarn"):
        return "yarn"
    return "npm"


Command = Union[str, Sequence[str]]


def command_display(cmd: Command) -> str:
    if isinstance(cmd, str):
        return cmd
    return subprocess.list2cmdline([str(part) for part in cmd])


def run_subprocess(cmd: Command, cwd: Path, timeout: int = 900) -> Tuple[int, str, str]:
    proc = subprocess.run(
        cmd,
        cwd=str(cwd),
        shell=isinstance(cmd, str),
        text=True,
        encoding="utf-8",
        errors="replace",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        timeout=timeout,
    )
    return proc.returncode, proc.stdout, proc.stderr


def result(name: str, status: str, required: bool, kind: str, cwd: Path, command: Optional[str], start: float,
           stdout: str = "", stderr: str = "", reason: str = "", exit_code: Optional[int] = None) -> StepResult:
    import time
    return StepResult(
        name=name,
        status=status,
        required=required,
        kind=kind,
        cwd=str(cwd),
        command=command,
        duration_seconds=round(time.time() - start, 3),
        stdout_tail=tail(stdout),
        stderr_tail=tail(stderr),
        reason=reason,
        exit_code=exit_code,
    )


def check_required_docs(root: Path, config: Dict[str, Any], step: Dict[str, Any]) -> StepResult:
    import time
    start = time.time()
    docs_dir_name = config.get("repo_layout", {}).get("docs", "cms-docs")
    candidates = [root / docs_dir_name, root]
    required_docs = config.get("required_docs", [])
    missing: List[str] = []
    found_map: Dict[str, str] = {}
    for doc in required_docs:
        found = None
        for base in candidates:
            candidate = base / doc
            if candidate.exists():
                found = candidate
                break
        if found:
            found_map[doc] = str(found.relative_to(root)) if found.is_relative_to(root) else str(found)
        else:
            missing.append(doc)
    if missing:
        return result(step["name"], "FAIL", step.get("required", True), "builtin", root, None, start,
                      reason="Missing required docs: " + ", ".join(missing))
    return result(step["name"], "PASS", step.get("required", True), "builtin", root, None, start,
                  stdout=json.dumps(found_map, indent=2), reason="All required docs found")


def git_status(root: Path, step: Dict[str, Any]) -> StepResult:
    import time
    start = time.time()
    if not (root / ".git").exists():
        return result(step["name"], "SKIP", step.get("required", False), "builtin", root, "git status --short", start,
                      reason="Not a git repository")
    rc, out, err = run_subprocess("git status --short", root, timeout=60)
    status = "PASS" if rc == 0 else ("FAIL" if step.get("required", False) else "WARN")
    reason = "Working tree clean" if out.strip() == "" else "Working tree has changes"
    if rc != 0:
        reason = "git status failed"
    return result(step["name"], status, step.get("required", False), "builtin", root, "git status --short", start, out, err, reason, rc)


def should_skip_for_missing(root: Path, step: Dict[str, Any]) -> Optional[str]:
    cwd = repo_path(root, step.get("cwd", "."))
    if not cwd.exists():
        return f"cwd does not exist: {step.get('cwd', '.')}"
    if "when_file" in step and not (cwd / step["when_file"]).exists():
        return f"required marker file not found: {step['when_file']}"
    if "when_file_any" in step:
        markers = step["when_file_any"]
        if not any((cwd / marker).exists() for marker in markers):
            return f"none of marker files found: {', '.join(markers)}"
    return None


def run_command_step(root: Path, config: Dict[str, Any], step: Dict[str, Any]) -> StepResult:
    import time
    start = time.time()
    cwd = repo_path(root, step.get("cwd", "."))
    required = bool(step.get("required", False))
    skip_reason = should_skip_for_missing(root, step)
    if skip_reason:
        return result(step["name"], "FAIL" if required else "SKIP", required, step["kind"], cwd, step.get("cmd"), start, reason=skip_reason)

    cmd = step["cmd"]
    blocked, pattern = command_is_blocked(cmd, config.get("blocked_command_patterns", []))
    if blocked:
        return result(step["name"], "FAIL", required, "command", cwd, cmd, start, reason=f"Blocked command pattern: {pattern}")

    try:
        rc, out, err = run_subprocess(cmd, cwd)
    except subprocess.TimeoutExpired as e:
        return result(step["name"], "FAIL" if required else "WARN", required, "command", cwd, cmd, start,
                      stdout=e.stdout or "", stderr=e.stderr or "", reason="Command timed out", exit_code=None)
    status = "PASS" if rc == 0 else ("FAIL" if required else "WARN")
    return result(step["name"], status, required, "command", cwd, cmd, start, out, err, "exit code " + str(rc), rc)


def run_package_script_step(root: Path, config: Dict[str, Any], step: Dict[str, Any]) -> StepResult:
    import time
    start = time.time()
    cwd = repo_path(root, step.get("cwd", "."))
    required = bool(step.get("required", False))
    if not cwd.exists():
        return result(step["name"], "FAIL" if required else "SKIP", required, "package_script", cwd, None, start,
                      reason=f"cwd does not exist: {step.get('cwd', '.')}")
    package_json = cwd / "package.json"
    if not package_json.exists():
        return result(step["name"], "FAIL" if required else "SKIP", required, "package_script", cwd, None, start,
                      reason="package.json not found")
    scripts = read_package_scripts(package_json)
    script = step["script"]
    if script not in scripts:
        return result(step["name"], "FAIL" if required else "SKIP", required, "package_script", cwd, None, start,
                      reason=f"script not found in package.json: {script}")
    runner = package_runner(cwd)
    if runner == "yarn":
        cmd = f"yarn {shlex.quote(script)}"
    else:
        cmd = f"{runner} run {shlex.quote(script)}"
    blocked, pattern = command_is_blocked(cmd, config.get("blocked_command_patterns", []))
    if blocked:
        return result(step["name"], "FAIL", required, "package_script", cwd, cmd, start, reason=f"Blocked command pattern: {pattern}")
    try:
        rc, out, err = run_subprocess(cmd, cwd)
    except subprocess.TimeoutExpired as e:
        return result(step["name"], "FAIL" if required else "WARN", required, "package_script", cwd, cmd, start,
                      stdout=e.stdout or "", stderr=e.stderr or "", reason="Command timed out", exit_code=None)
    status = "PASS" if rc == 0 else ("FAIL" if required else "WARN")
    return result(step["name"], status, required, "package_script", cwd, cmd, start, out, err, "exit code " + str(rc), rc)


def run_python_step(root: Path, step: Dict[str, Any]) -> StepResult:
    import time
    start = time.time()
    required = bool(step.get("required", True))
    script = repo_path(root, step["script"])
    if not script.exists():
        return result(step["name"], "FAIL" if required else "SKIP", required, "python", root, str(script), start,
                      reason="python script not found")
    cmd = [sys.executable, str(script), "--root", str(root)]
    try:
        rc, out, err = run_subprocess(cmd, root)
    except subprocess.TimeoutExpired as e:
        return result(step["name"], "FAIL" if required else "WARN", required, "python", root, command_display(cmd), start,
                      stdout=e.stdout or "", stderr=e.stderr or "", reason="Python check timed out")
    status = "PASS" if rc == 0 else ("FAIL" if required else "WARN")
    return result(step["name"], status, required, "python", root, command_display(cmd), start, out, err, "exit code " + str(rc), rc)


def execute_step(root: Path, config: Dict[str, Any], step: Dict[str, Any]) -> List[StepResult]:
    if "suite" in step:
        return execute_suite(root, config, step["suite"])
    kind = step.get("kind")
    if kind == "builtin":
        if step.get("action") == "check_required_docs":
            return [check_required_docs(root, config, step)]
        if step.get("action") == "git_status":
            return [git_status(root, step)]
        raise ValueError(f"Unknown builtin action: {step.get('action')}")
    if kind == "command":
        return [run_command_step(root, config, step)]
    if kind == "package_script":
        return [run_package_script_step(root, config, step)]
    if kind == "python":
        return [run_python_step(root, step)]
    raise ValueError(f"Unknown step kind: {kind}")


def execute_suite(root: Path, config: Dict[str, Any], suite_name: str) -> List[StepResult]:
    suites = config.get("suites", {})
    if suite_name not in suites:
        raise SystemExit(f"Unknown suite: {suite_name}")
    results: List[StepResult] = []
    for step in suites[suite_name]:
        step_results = execute_step(root, config, step)
        results.extend(step_results)
        for r in step_results:
            append_event({"time": now_iso(), "suite": suite_name, **asdict(r)})
    return results


def summarize(results: List[StepResult]) -> Dict[str, Any]:
    counts: Dict[str, int] = {"PASS": 0, "FAIL": 0, "SKIP": 0, "WARN": 0}
    for r in results:
        counts[r.status] = counts.get(r.status, 0) + 1
    blocking = [r for r in results if r.status == "FAIL" and r.required]
    return {
        "time": now_iso(),
        "overall_status": "FAIL" if blocking else "PASS",
        "counts": counts,
        "blocking_failures": [r.name for r in blocking],
        "results": [asdict(r) for r in results],
    }


def write_reports(summary: Dict[str, Any]) -> None:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    LATEST_JSON.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    lines = []
    lines.append(f"# Harness Report — {summary['overall_status']}")
    lines.append("")
    lines.append(f"Generated: `{summary['time']}`")
    lines.append("")
    lines.append("## Counts")
    lines.append("")
    for key, value in summary["counts"].items():
        lines.append(f"- **{key}**: {value}")
    lines.append("")
    if summary["blocking_failures"]:
        lines.append("## Blocking failures")
        lines.append("")
        for name in summary["blocking_failures"]:
            lines.append(f"- {name}")
        lines.append("")
    lines.append("## Step results")
    lines.append("")
    lines.append("| Status | Required | Step | Reason | Duration |")
    lines.append("|---|---:|---|---|---:|")
    for r in summary["results"]:
        reason = str(r.get("reason", "")).replace("|", "\\|").replace("\n", " ")
        lines.append(f"| {r['status']} | {r['required']} | `{r['name']}` | {reason} | {r['duration_seconds']}s |")
    lines.append("")
    lines.append("## Failed/Warn command output tails")
    lines.append("")
    for r in summary["results"]:
        if r["status"] in {"FAIL", "WARN"}:
            lines.append(f"### {r['name']}")
            lines.append("")
            lines.append(f"Command: `{r.get('command')}`")
            lines.append("")
            if r.get("stdout_tail"):
                lines.append("STDOUT:")
                lines.append("```text")
                lines.append(r["stdout_tail"])
                lines.append("```")
            if r.get("stderr_tail"):
                lines.append("STDERR:")
                lines.append("```text")
                lines.append(r["stderr_tail"])
                lines.append("```")
            lines.append("")
    LATEST_MD.write_text("\n".join(lines), encoding="utf-8")


def cmd_list(config: Dict[str, Any]) -> None:
    print("Available suites:")
    for name in config.get("suites", {}):
        print(f"- {name}")


def cmd_doctor(root: Path, config: Dict[str, Any]) -> int:
    print("CMS Execution Harness Doctor")
    print(f"Python: {sys.version.split()[0]}")
    print(f"Platform: {platform.platform()}")
    print(f"Repo root: {root}")
    print(f"Harness: {HARNESS_DIR}")
    for tool in ["git", "node", "npm", "pnpm", "docker"]:
        print(f"{tool}: {'FOUND' if command_exists(tool) else 'missing'}")
    print("Repo layout:")
    for label, rel in config.get("repo_layout", {}).items():
        p = root / rel
        print(f"- {label}: {rel} -> {'exists' if p.exists() else 'missing'}")
    return 0


def cmd_task(root: Path, task_file: Path) -> int:
    if not task_file.exists():
        print(f"Task file not found: {task_file}", file=sys.stderr)
        return 2
    print(task_file.read_text(encoding="utf-8"))
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="CMS MVP execution harness")
    parser.add_argument("--root", default=str(DEFAULT_ROOT), help="repository root")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list")
    sub.add_parser("doctor")
    run_p = sub.add_parser("run")
    run_p.add_argument("suite", help="suite name")
    task_p = sub.add_parser("task")
    task_p.add_argument("task_file")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    config = load_config()

    if args.cmd == "list":
        cmd_list(config)
        return 0
    if args.cmd == "doctor":
        return cmd_doctor(root, config)
    if args.cmd == "task":
        return cmd_task(root, Path(args.task_file))
    if args.cmd == "run":
        results = execute_suite(root, config, args.suite)
        report = summarize(results)
        write_reports(report)
        for r in results:
            print(f"{r.status:4} {'REQ' if r.required else 'OPT'} {r.name} — {r.reason}")
        print(f"\nOverall: {report['overall_status']}")
        print(f"Report: {LATEST_MD}")
        return 1 if report["overall_status"] == "FAIL" else 0
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
