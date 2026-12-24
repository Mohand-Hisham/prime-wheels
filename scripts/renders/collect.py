"""Copies finished renders into the app and writes the list of layers it reads."""

import json
import shutil
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "work" / "out"
APP = HERE.parent.parent
TARGET = APP / "public" / "renders"

path = APP / "src" / "lib" / "configurator" / "renders.json"
# Views that are not in the work folder any more stay as they are.
manifest = json.loads(path.read_text()) if path.exists() else {}
for meta in sorted([*OUT.glob("*/*/meta.json"), *OUT.glob("cars/*/*/*/meta.json")]):
    view = meta.parent
    key = view.relative_to(OUT).as_posix()
    manifest[key] = json.loads(meta.read_text())
    (TARGET / key).mkdir(parents=True, exist_ok=True)
    for image in view.glob("*.webp"):
        shutil.copy2(image, TARGET / key)

(TARGET / "swatch").mkdir(parents=True, exist_ok=True)
for image in (OUT / "swatch").glob("*.webp"):
    shutil.copy2(image, TARGET / "swatch")

path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n")
print(f"{len(manifest)} views")
