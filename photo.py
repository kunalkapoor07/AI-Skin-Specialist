"""Quick checks that a photo is usable. They look at size, light and sharpness only."""
from PIL import Image, ImageFilter, ImageOps, ImageStat

MIN_SIDE = 400
DARK, BRIGHT = 60, 215
BLUR = 12
CHECK_SIDE = 512
_EDGES = ImageFilter.Kernel((3, 3), (0, 1, 0, 1, -4, 1, 0, 1, 0), scale=1, offset=128)


def measure(path):
    with Image.open(path) as source:
        image = ImageOps.exif_transpose(source).convert("L")
        shortest = min(image.size)
        image.thumbnail((CHECK_SIDE, CHECK_SIDE))
        edges = image.filter(_EDGES).crop((1, 1, image.width - 1, image.height - 1))
        return {"shortest_side": shortest, "light": ImageStat.Stat(image).mean[0], "detail": ImageStat.Stat(edges).var[0]}


def photo_problems(path):
    """Return plain advice for each problem. An empty list means no problem was noticed."""
    values = measure(path)
    problems = []
    if values["shortest_side"] < MIN_SIDE:
        problems.append("The photo is small. Move closer or use the original file.")
    if values["light"] < DARK:
        problems.append("The photo is dark. Take it again near a window or lamp.")
    elif values["light"] > BRIGHT:
        problems.append("The photo is very bright. Turn off the flash or step out of direct sun.")
    if values["detail"] < BLUR:
        problems.append("The photo may be blurred. Hold the phone steady and tap the area to focus.")
    return problems
