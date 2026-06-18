import unittest
from pathlib import Path


class BackendFoundationTests(unittest.TestCase):
    def test_cms_api_foundation_has_required_hexagonal_layout(self):
        root = Path.cwd()
        expected_paths = [
            "cms-api/package.json",
            "cms-api/tsconfig.json",
            "cms-api/src/modules/auth/domain",
            "cms-api/src/modules/auth/application",
            "cms-api/src/modules/auth/adapters",
            "cms-api/src/modules/users/domain",
            "cms-api/src/modules/users/application",
            "cms-api/src/modules/users/adapters",
            "cms-api/src/modules/content/domain",
            "cms-api/src/modules/content/application",
            "cms-api/src/modules/content/adapters",
            "cms-api/src/modules/media/domain",
            "cms-api/src/modules/media/application",
            "cms-api/src/modules/media/adapters",
            "cms-api/src/modules/audit/domain",
            "cms-api/src/modules/audit/application",
            "cms-api/src/modules/audit/adapters",
            "cms-api/src/modules/public-api/domain",
            "cms-api/src/modules/public-api/application",
            "cms-api/src/modules/public-api/adapters",
            "cms-api/src/modules/notifications/domain",
            "cms-api/src/modules/notifications/application",
            "cms-api/src/modules/notifications/adapters",
            "cms-api/src/shared",
            "cms-api/src/composition",
            "cms-api/test/unit",
            "cms-api/test/integration",
            "cms-api/test/e2e",
            "cms-api/.dependency-cruiser.cjs",
        ]

        missing = [path for path in expected_paths if not (root / path).exists()]

        self.assertEqual(missing, [])


if __name__ == "__main__":
    unittest.main()
