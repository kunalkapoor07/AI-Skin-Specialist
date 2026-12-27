"""Spoil good photos step by step and count what the photo checks notice.

Run: python -m evaluation.photos FOLDER, where the folder holds sharp, well-lit photos.
"""
import json
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

from photo import CHECK_SIDE, photo_problems

SPOILED = {
    "as taken": ("", lambda image: image),
    "slightly blurred": ("blurred", lambda image: image.filter(ImageFilter.GaussianBlur(2))),
    "blurred": ("blurred", lambda image: image.filter(ImageFilter.GaussianBlur(4))),
    "badly blurred": ("blurred", lambda image: image.filter(ImageFilter.GaussianBlur(8))),
    "one quarter of the light": ("dark", lambda image: image.point(lambda v: v // 4)),
    "washed out": ("bright", lambda image: image.point(lambda v: 200 + v // 5)),
}


def noticed(folder):
    counts = {name: 0 for name in SPOILED}
    paths = sorted(p for p in Path(folder).iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    with tempfile.TemporaryDirectory() as scratch:
        for path in paths:
            with Image.open(path) as source:
                image = ImageOps.exif_transpose(source).convert("RGB")
            # The same width for all, so that one blur setting means the same thing in every photo.
            image = image.resize((CHECK_SIDE * 2, round(CHECK_SIDE * 2 * image.height / image.width)))
            for name, (word, spoil) in SPOILED.items():
                spoil(image).save(Path(scratch) / "photo.png")
                problems = " ".join(photo_problems(Path(scratch) / "photo.png"))
                counts[name] += word in problems if word else bool(problems)
    return {"photos": len(paths), "flagged": counts}


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    print(json.dumps(noticed(sys.argv[1]), indent=2))
