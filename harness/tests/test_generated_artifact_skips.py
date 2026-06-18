import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from harness.lib import arch_guard, secret_scan


class GeneratedArtifactSkipTests(unittest.TestCase):
    def test_secret_scan_skips_stryker_temp_files(self):
        root = Path.cwd()
        generated = root / "cms-api" / ".stryker-tmp" / "sandbox" / "generated.ts"

        self.assertTrue(secret_scan.is_skipped(generated, root))

    def test_secret_scan_skips_pnpm_store_files(self):
        root = Path.cwd()
        generated = root / ".pnpm-store" / "v10" / "projects" / "generated.ts"

        self.assertTrue(secret_scan.is_skipped(generated, root))

    def test_arch_guard_skips_stryker_temp_files(self):
        with TemporaryDirectory() as temp_dir:
            root = Path(temp_dir)
            generated = root / "cms-api" / ".stryker-tmp" / "sandbox" / "src" / "generated.ts"
            generated.parent.mkdir(parents=True)
            generated.write_text("import '@nestjs/common';\n", encoding="utf-8")

            files = list(arch_guard.iter_ts_files(root))

        self.assertEqual(files, [])


if __name__ == "__main__":
    unittest.main()
