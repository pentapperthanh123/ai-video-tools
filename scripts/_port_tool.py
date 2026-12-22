"""Port helper used once during the core refactor: copy a script into core/, swap the ROOT preamble."""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PREAMBLE = '''STUDIO_ROOT = Path(__file__).resolve().parents[2]
if str(STUDIO_ROOT) not in sys.path:
    sys.path.insert(0, str(STUDIO_ROOT))
from core.paths import add_project_arg, load_project, profile as qa_profile  # noqa: E402

# Data paths are PROJECT-relative: ROOT becomes projects/<slug>/ in main() (--project or studio default).
ROOT = STUDIO_ROOT
PROJ = None
'''
def port(src: str, dst: str, root_line_re: str) -> None:
    s = (ROOT / src).read_text(encoding="utf-8")
    m = re.search(root_line_re, s, re.M)
    assert m, (src, root_line_re)
    s = s[: m.start()] + PREAMBLE + s[m.end():]
    if not re.search(r"^import sys", s, re.M):
        s = s.replace("from pathlib import Path\n", "from pathlib import Path\nimport sys\n", 1)
    (ROOT / dst).write_text(s, encoding="utf-8")
    print("ported", src, "->", dst)
if __name__ == "__main__":
    port(sys.argv[1], sys.argv[2], sys.argv[3])
