import subprocess
import unittest
from pathlib import Path


class SourceTrackingTests(unittest.TestCase):
    def test_backend_output_ports_and_adapters_are_not_gitignored(self):
        root = Path.cwd()
        source_paths = [
            "cms-api/src/modules/auth/application/ports/out/user-repository.port.ts",
            "cms-api/src/modules/auth/adapters/out/persistence/prisma-user.repository.ts",
        ]

        for source_path in source_paths:
            result = subprocess.run(
                ["git", "check-ignore", "--quiet", source_path],
                cwd=root,
                check=False,
            )
            self.assertEqual(result.returncode, 1, f"source file is ignored: {source_path}")


if __name__ == "__main__":
    unittest.main()
