import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from media_pipeline import prepare_visual, DemoMediaError


class MediaPipelineTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.audio = Path(self.directory.name) / "audio.wav"
        self.audio.write_bytes(b"synthetic audio")
        self.image = Path(self.directory.name) / "image.jpg"
        self.image.write_bytes(b"synthetic image")
        self.video = Path(self.directory.name) / "video.mp4"
        self.video.write_bytes(b"synthetic video")

    def test_requires_opt_in_before_processing(self):
        with patch("media_pipeline.subprocess.run") as ffmpeg:
            with self.assertRaises(DemoMediaError):
                with prepare_visual(self.audio, video_path=self.video):
                    pass
            ffmpeg.assert_not_called()

    def test_exactly_one_visual_input(self):
        with self.assertRaises(DemoMediaError):
            with prepare_visual(self.audio, self.image, self.video, demo_consent=True):
                pass

    def test_image_is_used_without_ffmpeg(self):
        with patch("media_pipeline.subprocess.run") as ffmpeg:
            with prepare_visual(self.audio, self.image, demo_consent=True) as (path, kind):
                self.assertEqual(path, str(self.image))
                self.assertEqual(kind, "uploaded image")
            ffmpeg.assert_not_called()

    def test_video_frame_is_temporary_and_explicit(self):
        def extract(args, **kwargs):
            self.assertEqual(kwargs["timeout"], 20)
            self.assertIn("-protocol_whitelist", args)
            Path(args[-1]).write_bytes(b"synthetic extracted frame")

        with patch("media_pipeline.subprocess.run", side_effect=extract):
            with prepare_visual(self.audio, video_path=self.video, demo_consent=True) as (path, kind):
                self.assertTrue(Path(path).is_file())
                self.assertEqual(kind, "first decoded video frame")
            self.assertFalse(Path(path).exists())

    def test_bad_video_is_rejected(self):
        with patch("media_pipeline.subprocess.run", side_effect=subprocess.TimeoutExpired("ffmpeg", 20)):
            with self.assertRaises(DemoMediaError):
                with prepare_visual(self.audio, video_path=self.video, demo_consent=True):
                    pass

    def test_frame_is_deleted_after_provider_failure(self):
        with patch("media_pipeline.subprocess.run", side_effect=lambda args, **kw: Path(args[-1]).write_bytes(b"x")):
            try:
                with prepare_visual(self.audio, video_path=self.video, demo_consent=True) as (path, _):
                    raise RuntimeError("simulated provider failure")
            except RuntimeError:
                self.assertFalse(Path(path).exists())


if __name__ == "__main__":
    unittest.main()
