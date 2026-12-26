import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from media_pipeline import prepare_visual, DemoMediaError, sample_offsets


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

    @staticmethod
    def synthetic_ffmpeg(args, **kwargs):
        if args[0] == "ffprobe":
            return subprocess.CompletedProcess(args, 0, stdout=b"10.0\n")
        Path(args[-1]).write_bytes(b"synthetic output")
        return subprocess.CompletedProcess(args, 0, stdout=b"")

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

    def test_contact_sheet_is_temporary_and_explicit(self):
        with patch("media_pipeline.subprocess.run", side_effect=self.synthetic_ffmpeg) as cmd:
            with prepare_visual(self.audio, video_path=self.video, demo_consent=True) as (path, kind):
                self.assertTrue(Path(path).is_file())
                self.assertIn("3 sampled video frames", kind)
                self.assertIn("0.0s, 4.5s, 8.0s", kind)
                self.assertEqual(cmd.call_count, 5)  # probe, 3 frames, contact sheet
                for call in cmd.call_args_list:
                    self.assertLessEqual(call.kwargs["timeout"], 12)
            self.assertFalse(Path(path).exists())

    def test_bad_video_is_rejected(self):
        with patch("media_pipeline.subprocess.run", side_effect=subprocess.TimeoutExpired("ffmpeg", 8)):
            with self.assertRaises(DemoMediaError):
                with prepare_visual(self.audio, video_path=self.video, demo_consent=True):
                    pass

    def test_overlong_video_rejected_before_extraction(self):
        with patch("media_pipeline.subprocess.run", return_value=subprocess.CompletedProcess([], 0, stdout=b"60.1")) as cmd:
            with self.assertRaises(DemoMediaError):
                with prepare_visual(self.audio, video_path=self.video, demo_consent=True):
                    pass
            self.assertEqual(cmd.call_count, 1)

    def test_frames_deleted_after_provider_failure(self):
        with patch("media_pipeline.subprocess.run", side_effect=self.synthetic_ffmpeg):
            try:
                with prepare_visual(self.audio, video_path=self.video, demo_consent=True) as (path, _):
                    dirname = Path(path).parent
                    self.assertEqual(len(list(dirname.glob("*.jpg"))), 4)
                    raise RuntimeError("simulated provider failure")
            except RuntimeError:
                self.assertFalse(dirname.exists())

    def test_offsets(self):
        self.assertEqual(sample_offsets(0.3), (0.0,))
        self.assertEqual(sample_offsets(10), (0.0, 4.5, 8.0))


if __name__ == "__main__":
    unittest.main()
