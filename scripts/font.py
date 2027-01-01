"""Optional release step. Run with the Pretendard 1.3.9 variable WOFF2 and fonttools[woff]."""
from pathlib import Path
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

src = Path(__file__).resolve().parents[1] / "src"
font = TTFont(sys.argv[1], recalcTimestamp=False)
chars = set(range(32, 127)) | set(range(160, 255))
for path in src.rglob("*"):
    if path.suffix in (".html", ".js", ".css"):
        chars.update(map(ord, path.read_text("utf-8")))
options = subset.Options()
options.hinting = False
options.layout_features = ["*"]
options.recalc_timestamp = False
options.name_IDs = ["*"]
selection = subset.Subsetter(options)
selection.populate(unicodes=sorted(chars))
selection.subset(font)
for label in font["name"].names:
    if label.nameID in (1, 3, 4, 6, 16, 25):
        label.string = "MarqueeLab".encode(label.getEncoding())
font.flavor = "woff2"
out = src / "fonts/marquee.woff2"
font.save(out)
missing = {c for c in chars if 0xAC00 <= c <= 0xD7A3} - set(font.getBestCmap())
assert not missing, missing
print(len(font.getBestCmap()), "glyphs,", out.stat().st_size, "bytes")
