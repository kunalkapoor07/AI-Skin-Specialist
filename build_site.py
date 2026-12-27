"""Copy the safety rules into docs/ and draw the sample picture for the browser demo."""
import json
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from safety import RULES

DOCS = Path(__file__).resolve().parent / "docs"


def rules_script():
    return f"const RULES = {json.dumps(RULES, indent=1)};\n"


def draw_sample(size=(900, 675), seed=4):
    """An invented drawing of a dry, red patch. It is not a photo of a person."""
    rng = random.Random(seed)
    skin = Image.new("RGB", size, (201, 152, 124))
    patch = Image.new("L", size, 0)
    draw = ImageDraw.Draw(patch)
    for _ in range(260):
        x, y = rng.gauss(size[0] * 0.5, 95), rng.gauss(size[1] * 0.5, 70)
        r = rng.uniform(6, 34)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=rng.randint(70, 170))
    skin.paste((176, 78, 70), mask=patch.filter(ImageFilter.GaussianBlur(7)))
    draw = ImageDraw.Draw(skin)
    for _ in range(150):
        x, y = rng.gauss(size[0] * 0.5, 85), rng.gauss(size[1] * 0.5, 62)
        draw.line((x, y, x + rng.uniform(-9, 9), y + rng.uniform(-5, 5)), fill=(228, 196, 178), width=2)
    for _ in range(420):
        x, y, slope = rng.uniform(0, size[0]), rng.uniform(0, size[1]), rng.uniform(-6, 6)
        draw.line((x, y, x + rng.uniform(10, 22), y + slope), fill=(186, 134, 106))
    grain = Image.effect_noise(size, 18).convert("RGB")
    return ImageChops.add(skin, grain, offset=-128)


if __name__ == "__main__":
    (DOCS / "rules.js").write_text(rules_script(), encoding="utf-8")
    if not (DOCS / "sample.jpg").exists():
        draw_sample().save(DOCS / "sample.jpg", quality=85)
