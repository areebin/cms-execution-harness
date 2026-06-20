import os
import unittest
from pathlib import Path
from unittest.mock import patch

from harness import runner


class RunnerCommandTests(unittest.TestCase):
    def test_subprocess_output_uses_utf8_with_replacement_for_windows_tooling(self):
        completed = runner.subprocess.CompletedProcess([], 0, "ok", "")

        with patch.object(runner.subprocess, "run", return_value=completed) as subprocess_run:
            runner.run_subprocess(["tool", "check"], Path.cwd())

        self.assertEqual(subprocess_run.call_args.kwargs["encoding"], "utf-8")
        self.assertEqual(subprocess_run.call_args.kwargs["errors"], "replace")

    def test_python_step_uses_argument_list_instead_of_shell_quoted_string(self):
        root = Path.cwd()
        step = {
            "name": "secrets.scan",
            "kind": "python",
            "script": "harness/lib/secret_scan.py",
            "required": True,
        }

        with patch.object(runner, "run_subprocess") as run_subprocess:
            run_subprocess.return_value = (0, "ok", "")

            result = runner.run_python_step(root, step)

        command = run_subprocess.call_args.args[0]
        self.assertIsInstance(command, list)
        self.assertEqual(command[0], os.fspath(Path(runner.sys.executable)))
        self.assertEqual(command[1], os.fspath(root / "harness/lib/secret_scan.py"))
        self.assertEqual(command[2:], ["--root", os.fspath(root)])
        self.assertEqual(result.status, "PASS")


if __name__ == "__main__":
    unittest.main()
