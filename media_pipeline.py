"""Bounded visual sampling for the synthetic informational demo."""
from contextlib import contextmanager
import math
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory


class DemoMediaError(ValueError):
    """Safe user-facing media validation error."""


MAX_AUDIO_BYTES = 20 * 1024 * 1024
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_VIDEO_BYTES = 50 * 1024 * 1024
MAX_VIDEO_SECONDS = 60
EXTRACT_TIMEOUT = 12


def _validate_file(path, limit, label):
    path = Path(path)
    if not path.is_file() or not path.stat().st_size:
        raise DemoMediaError(f"{label} is missing or empty.")
    if path.stat().st_size > limit:
        raise DemoMediaError(f"{label} exceeds the {limit // (1024 * 1024)} MiB demo limit.")
    return path


def _run(args, *, timeout=EXTRACT_TIMEOUT):
    return subprocess.run(args, check=True, capture_output=True, timeout=timeout)


def probe_duration(video) -> float:
    result = _run([
        "ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe",
        "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(video),
    ], timeout=8)
    try:
        duration = float(result.stdout.strip())
    except (ValueError, TypeError) as exc:
        raise DemoMediaError("The video has no readable duration.") from exc
    if not math.isfinite(duration) or duration <= 0 or duration > MAX_VIDEO_SECONDS:
        raise DemoMediaError("Use a video with a readable duration of at most 60 seconds.")
    return duration


def sample_offsets(duration: float) -> tuple[float, ...]:
    """For very short clips use one frame; otherwise sample early, middle and late."""
    if duration < 1:
        return (0.0,)
    return (0.0, round(duration * 0.45, 3), round(duration * 0.8, 3))


def _sample_contact_sheet(video: Path, directory: Path):
    duration = probe_duration(video)
    offsets = sample_offsets(duration)
    frames = []
    for index, offset in enumerate(offsets):
        frame = directory / f"sample_{index}.jpg"
        _run([
            "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file,pipe",
            "-ss", str(offset), "-i", str(video), "-map", "0:v:0", "-frames:v", "1",
            "-vf", "scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2",
            "-y", str(frame),
        ])
        _validate_file(frame, MAX_IMAGE_BYTES, "Sampled frame")
        frames.append(frame)
    if len(frames) == 1:
        return str(frames[0]), "one still frame from a short video"
    sheet = directory / "sample_sheet.jpg"
    inputs = [arg for frame in frames for arg in ("-i", str(frame))]
    _run([
        "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", *inputs,
        "-filter_complex", f"hstack=inputs={len(frames)}", "-frames:v", "1", "-y", str(sheet),
    ])
    _validate_file(sheet, MAX_IMAGE_BYTES, "Frame contact sheet")
    offsets_text = ", ".join(f"{offset:.1f}s" for offset in offsets)
    return str(sheet), f"{len(frames)} sampled video frames in a contact sheet (target offsets {offsets_text})"


@contextmanager
def prepare_visual(audio_path, image_path=None, video_path=None, *, demo_consent=False):
    """Yield a single still image/contact sheet, never a full video assessment."""
    if not demo_consent:
        raise DemoMediaError("Confirm that the inputs are synthetic or authorized demo media.")
    if not audio_path:
        raise DemoMediaError("Please upload or record a voice description.")
    _validate_file(audio_path, MAX_AUDIO_BYTES, "Audio")
    if image_path and video_path:
        raise DemoMediaError("Choose one skin image or one short video, not both.")
    if image_path:
        yield str(_validate_file(image_path, MAX_IMAGE_BYTES, "Image")), "uploaded image"
        return
    if not video_path:
        raise DemoMediaError("Please upload a skin image or a short video.")
    video = _validate_file(video_path, MAX_VIDEO_BYTES, "Video")
    with TemporaryDirectory(prefix="skin_demo_") as directory:
        try:
            prepared = _sample_contact_sheet(video, Path(directory))
        except (OSError, subprocess.SubprocessError) as exc:
            raise DemoMediaError("Cannot sample video frames. Check that FFmpeg and FFprobe are installed and the media is valid.") from exc
        yield prepared
