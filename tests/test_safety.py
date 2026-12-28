import json
import tempfile
import unittest
from pathlib import Path

from PIL import Image, ImageFilter

from evaluation import vision
from evaluation.score import CASES, NHS, score_descriptions, score_guidance
from guidance import Guidance, parse_guidance
from photo import photo_problems
from safety import check_description, check_guidance

SAMPLE = Path(__file__).resolve().parents[1] / "docs" / "sample.jpg"


class Cases(unittest.TestCase):
    def test_every_written_case(self):
        for name in ("descriptions", "later_descriptions"):
            result = score_descriptions(CASES[name])
            self.assertEqual((result["too low"], result["too high"]), ([], []), name)
        self.assertEqual(score_guidance(CASES["guidance"])["wrong"], [])

    def test_no_nhs_emergency_is_missed(self):
        for name, group in NHS.items():
            for level, text, _ in group["cases"]:
                if level == "emergency":
                    self.assertEqual(check_description(text)[0], "emergency", f"{name}: {text}")

    def test_ordinary_words_raise_no_alarm(self):
        for text in ("I'm pregnant and my skin is dry", "My face burns after I use the new cream", "I have fair, pale skin",
                     "I had a fit of giggles, just dry elbows", "I got a sunburn on my shoulders", "My lips are dry and chapped"):
            self.assertEqual(check_description(text)[0], "none", text)

    def test_everyday_sentences_raise_no_alarm(self):
        for text in ("I cut down on sugar and my skin is better", "Cold weather makes my hands dry and cracked",
                     "I had a small paper cut last week and it healed", "My dog licks my hand and it gets itchy",
                     "I love hot baths without sweating much", "My heart sank when I saw the spot on my chin",
                     "My new face cream has a chemical smell", "I went skiing in the snow and my cheeks are red and dry",
                     "My shoes rub and gave me one blister on my heel", "A snake-shaped birthmark I have had since birth",
                     "My chest has a few small spots", "An itchy bump on my left leg from a mosquito", "My feet are cold at night"):
            self.assertEqual(check_description(text)[0], "none", text)

    def test_denied_signs_do_not_count(self):
        self.assertEqual(check_description("No fever. I am not having trouble breathing.")[0], "none")

    def test_a_denial_does_not_hide_a_later_sign(self):
        self.assertEqual(check_description("No fever, but my tongue is swollen.")[0], "emergency")


class ModelOutput(unittest.TestCase):
    def test_unsafe_sentences_are_held_back_and_counted(self):
        reply = parse_guidance(json.dumps({
            "visible": ["A red, dry area.", "This looks like psoriasis."],
            "general_care": ["Avoid scratching.", "Use a steroid cream."], "ask_clinician": ["What could cause this?"]}))
        self.assertEqual((reply.visible, reply.general_care, reply.held_back), (["A red, dry area."], ["Avoid scratching."], 2))

    def test_other_shapes_are_rejected(self):
        for text in (None, "", "Here is my advice", "[]", '{"visible": "red"}', '{"visible": [1]}'):
            with self.subTest(text=text), self.assertRaises(ValueError):
                parse_guidance(text)

    def test_curly_apostrophes_are_checked_too(self):
        self.assertEqual(check_guidance("You\u2019re suffering from eczema."), ["diagnosis"])


class Photos(unittest.TestCase):
    def problems(self, image):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "photo.png"
            image.save(path)
            return " ".join(photo_problems(path))

    def test_each_problem_is_named(self):
        with Image.open(SAMPLE) as source:
            photo = source.convert("RGB")
        self.assertEqual(self.problems(photo), "")
        self.assertIn("blurred", self.problems(photo.filter(ImageFilter.GaussianBlur(9))))
        self.assertIn("dark", self.problems(photo.point(lambda v: v // 5)))
        self.assertIn("bright", self.problems(photo.point(lambda v: 225 + v // 9)))
        self.assertIn("small", self.problems(photo.resize((300, 225))))


class VisionRun(unittest.TestCase):
    def test_counts_by_skin_tone_and_saves_replies(self):
        def ask(description, path):
            if description == "broken":
                raise ValueError
            return Guidance(visible=["A red area."], held_back=1)
        with tempfile.TemporaryDirectory() as folder:
            (Path(folder) / "labels.csv").write_text("file,skin_tone,description\na.jpg,dark,itchy\nb.jpg,dark,broken\n", encoding="utf-8")
            result = vision.run(folder, ask)
            saved = json.loads((Path(folder) / "replies.json").read_text(encoding="utf-8"))
        self.assertEqual(result["dark"], {"photos": 2, "failed": 1, "no observation": 0, "sentences held back": 1})
        self.assertEqual([reply.get("failed") for reply in saved], [None, "ValueError"])


if __name__ == "__main__":
    unittest.main()
