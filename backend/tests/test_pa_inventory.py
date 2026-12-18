import io
from contextlib import redirect_stdout
from pathlib import Path
import subprocess
import tempfile
import unittest

from pa_inventory import inspect


class InventoryTests(unittest.TestCase):
    def setUp(self):
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.stage = self.home / "trade-sync"
        self.live = self.home / "trade"
        for root in (self.live, self.stage):
            (root / "backend/app").mkdir(parents=True)
            for name in ("app/main.py", "requirements-pythonanywhere.txt", "pa_site.py"):
                (root / "backend" / name).write_bytes(b"example")
        self.git("init", "-q", "-b", "fix/55-pythonanywhere-backend")
        self.git("add", "backend")
        self.git("-c", "user.name=Test", "-c", "user.email=test@example.org", "commit", "-qm", "fixture")
        self.pin = self.git("rev-parse", "HEAD").strip()
        self.output = self.enterContext(redirect_stdout(io.StringIO()))

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.stage, text=True)

    def test_matches_against_commit_even_with_dirty_staging_and_live_caches(self):
        self.git("remote", "add", "origin", "https://private-value@example.org/trade")
        (self.stage / "backend/app/main.py").write_text("changed")
        (self.live / "backend/.env").write_text("private-value")
        cache = self.live / "backend/app/__pycache__"
        cache.mkdir()
        (cache / "main.pyc").touch()
        self.assertEqual(inspect(self.home, self.pin), 0)
        self.assertIn("changes=True", self.output.getvalue())
        self.assertNotIn("private-value", self.output.getvalue())
        self.assertFalse((self.live / ".git").exists())

    def test_reports_drift_without_disclosing_private_paths(self):
        subprocess.check_call(["git", "init", "-q"], cwd=self.live)
        (self.live / "backend/pa_site.py").unlink()
        (self.live / "backend/app/main.py").write_bytes(b"changed")
        (self.live / "backend/app/private-name").touch()
        self.assertEqual(inspect(self.home, self.pin), 1)
        result = self.output.getvalue()
        self.assertIn("no HEAD commit", result)
        self.assertIn("different: 1 missing: 1 extra app entries: 1", result)
        self.assertNotIn("private-name", result)

    def test_wrong_pin_and_link_rejected(self):
        with self.assertRaises(ValueError):
            inspect(self.home, "0" * 40)
        path = self.live / "backend/pa_site.py"
        path.unlink()
        try:
            path.symlink_to(self.live / "backend/app/main.py")
        except OSError:
            self.skipTest("symlinks unavailable")
        with self.assertRaises(ValueError):
            inspect(self.home, self.pin)
