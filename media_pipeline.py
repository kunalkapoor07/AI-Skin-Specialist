"""Validation and temporary-frame extraction for the informational demo."""
from contextlib import contextmanager
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

class DemoMediaError(ValueError):
    """Safe user-facing media validation error."""


MAX_AUDIO_BYTES = 20 * 1024 * 1024
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_VIDEO_BYTES = 50 * 1024 * 1024


def _validate_file(path, limit, label):
    path = Path(path)
    if not path.is_file() or not path.stat().st_size:
        raise DemoMediaError(f"{label} is missing or empty.")
    if path.stat().st_size > limit:
        raise DemoMediaError(f"{label} exceeds the {limit // (1024 * 1024)} MiB demo limit.")
    return path


@contextmanager
def prepare_visual(audio_path, image_path=None, video_path=None, *, demo_consent=False):
    """Yield a still image path; never claim to review the whole video."""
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
        frame = Path(directory) / "frame.jpg"
        try:
            subprocess.run(
                ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error",
                 "-protocol_whitelist", "file,pipe", "-i", str(video),
                 "-map", "0:v:0", "-frames:v", "1", "-vf",
                 "scale=1024:1024:force_original_aspect_ratio=decrease", "-y", str(frame)],
                check=True, capture_output=True, timeout=20,
            )
        except (OSError, subprocess.SubprocessError) as exc:
            raise DemoMediaError("Cannot extract a frame. Check that FFmpeg is installed and the video is valid.") from exc
        _validate_file(frame, MAX_IMAGE_BYTES, "Extracted frame")
        yield str(frame), "first decoded video frame"
