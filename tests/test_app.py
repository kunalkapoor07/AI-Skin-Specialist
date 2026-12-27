"""Run the app's steps with stand-ins for every provider."""
import os
import unittest
from pathlib import Path
from unittest.mock import patch

import gradio as gr

import main
from guidance import Guidance

SAMPLE = str(Path(__file__).resolve().parents[1] / "docs" / "sample.jpg")
REPLY = Guidance(["A red patch."], ["Avoid scratching."], ["What could cause this?"], held_back=1)


@patch.dict(os.environ, {"DEEPGRAM_API_KEY": "", "GROQ_API_KEY": ""})
class App(unittest.TestCase):
    def run_step(self, text="A dry patch that itches.", image=SAMPLE, consent=True, ticked=(), audio=None):
        with patch("main.get_guidance", return_value=REPLY) as model:
            _, result, _, summary = main.process(text, audio, image, None, consent, list(ticked))
        self.addCleanup(Path(summary).unlink)
        return result, Path(summary).read_text(encoding="utf-8"), model

    def test_typed_description_gives_result_and_summary(self):
        result, summary, model = self.run_step()
        model.assert_called_once()
        self.assertIn("No urgent sign was recognised", result)
        self.assertIn("1 AI sentence was left out", result)
        self.assertIn("A dry patch that itches.", summary)

    def test_emergency_words_stop_before_photo_permission_and_model(self):
        result, _, model = self.run_step("My tongue is swelling", image=None, consent=False)
        model.assert_not_called()
        self.assertIn("Get emergency help now", result)

    def test_emergency_said_aloud_never_reaches_the_vision_model(self):
        with patch("main.transcribe", return_value="I can't breathe properly"):
            result, _, model = self.run_step("", audio=SAMPLE)
        model.assert_not_called()
        self.assertIn("Get emergency help now", result)

    def test_ticked_sign_raises_the_level(self):
        label = next(label for label, name in main.LABELS.items() if name == "eye")
        self.assertIn("Get medical advice today", self.run_step(ticked=[label])[0])

    def test_missing_input_and_provider_errors_are_plain(self):
        with self.assertRaisesRegex(gr.Error, "Add a photo"):
            self.run_step(image=None)
        with self.assertRaisesRegex(gr.Error, "you may share"):
            self.run_step(consent=False)
        with patch("main.get_guidance", side_effect=RuntimeError("secret detail")), self.assertRaises(gr.Error) as caught:
            main.process("A dry patch.", None, SAMPLE, None, True, [])
        self.assertNotIn("secret", str(caught.exception))

    def test_description_cannot_add_markup(self):
        result, _, _ = self.run_step("Patch <img src=x> [link](http://example.test)")
        self.assertIn(r"\<img", result)
        self.assertIn(r"\[link\]\(", result)


if __name__ == "__main__":
    unittest.main()
