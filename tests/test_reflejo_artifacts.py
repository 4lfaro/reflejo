import json
import re
import unittest
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT_DIR / "src"


class TestReflejoArtifacts(unittest.TestCase):
    """Pruebas de integridad estructural y seguridad (ausencia de secretos) para REFLEJO."""

    def test_required_files_exist(self):
        expected = [
            ROOT_DIR / "package.json",
            ROOT_DIR / ".env.example",
            ROOT_DIR / ".gitignore",
            ROOT_DIR / "README.md",
            ROOT_DIR / "CHANGELOG.md",
            ROOT_DIR / "LICENSE",
            SRC_DIR / "app" / "page.tsx",
            SRC_DIR / "app" / "layout.tsx",
            SRC_DIR / "app" / "api" / "coach" / "route.ts",
            SRC_DIR / "lib" / "severity.ts",
            SRC_DIR / "lib" / "coach.ts",
            SRC_DIR / "store" / "useReflejoStore.ts",
        ]
        for path in expected:
            with self.subTest(file=str(path.relative_to(ROOT_DIR))):
                self.assertTrue(path.is_file(), f"Falta archivo requerido: {path}")
                self.assertGreater(path.stat().st_size, 0, f"Archivo vacío: {path}")

    def test_package_json_and_env_example(self):
        pkg = json.loads((ROOT_DIR / "package.json").read_text(encoding="utf-8"))
        self.assertIn("next", pkg["dependencies"])
        self.assertIn("@google/generative-ai", pkg["dependencies"])
        self.assertIn("zustand", pkg["dependencies"])

        env_example = (ROOT_DIR / ".env.example").read_text(encoding="utf-8")
        self.assertIn("GEMINI_API_KEY=", env_example)
        self.assertIn("AI_DEBUG_MODE=", env_example)

    def test_no_secret_env_files_or_hardcoded_api_keys(self):
        for forbidden in (".env", ".env.local", ".env.production", ".next"):
            with self.subTest(path=forbidden):
                self.assertFalse((ROOT_DIR / forbidden).exists(), f"No debe existir en el repo: {forbidden}")

        key_pattern = re.compile(r"AIza[0-9A-Za-z\-_]{20,}")
        for path in ROOT_DIR.rglob("*"):
            if not path.is_file():
                continue
            if any(part in {"node_modules", ".git", "__pycache__"} for part in path.parts):
                continue
            if path.suffix in {".ico", ".png", ".jpg", ".svg"} or path.name == "package-lock.json":
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            self.assertIsNone(
                key_pattern.search(text),
                f"Posible clave de API encontrada en {path.relative_to(ROOT_DIR)}",
            )


if __name__ == "__main__":
    unittest.main()
