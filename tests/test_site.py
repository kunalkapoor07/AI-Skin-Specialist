"""Open the browser demo in Chrome and compare it with the Python rules."""
import unittest
from pathlib import Path

from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

import build_site
from evaluation.score import CASES, NHS
from safety import RULES, check_description


class Site(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(channel="chrome")

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.errors = []
        self.page = self.browser.new_page(viewport={"width": 390, "height": 800})
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto((build_site.DOCS / "index.html").as_uri())

    def tearDown(self):
        overflow = self.page.evaluate("document.documentElement.scrollWidth - innerWidth")
        self.page.close()
        self.assertEqual(self.errors, [])
        self.assertLessEqual(overflow, 0, "the page scrolls sideways on a phone")

    def test_rules_file_is_current(self):
        self.assertEqual((build_site.DOCS / "rules.js").read_text(encoding="utf-8"), build_site.rules_script())

    def test_checks_match_python(self):
        texts = [text for name in ("descriptions", "later_descriptions") for _, text in CASES[name]]
        texts += [case[1] for group in NHS.values() for case in group["cases"]]
        theirs = self.page.evaluate("texts => texts.map(t => { const r = checkDescription(t); return [r.level, r.signs]; })", texts)
        self.assertEqual(theirs, [list(check_description(text)) for text in texts])

    def test_emergency_sign_stops_the_steps(self):
        self.page.check("#sign-breathing")
        self.page.click("#next")
        self.assertIn("Get emergency help now", self.page.locator("#stop").inner_text())
        self.assertFalse(self.page.locator("#step-2").is_visible())

    def test_every_sign_can_be_ticked_and_injuries_are_grouped(self):
        self.assertEqual(self.page.locator("#step-1 input").count(), len(RULES["signs"]))
        self.assertEqual(self.page.locator("#signs-injury input").count(), sum(s.get("group") == "injury" for s in RULES["signs"]))
        self.page.check("#sign-wound")
        self.page.click("#next")
        self.assertIn("Get emergency help now", self.page.locator("#stop").inner_text())

    def test_emergency_words_are_caught_later(self):
        self.page.click("#next")
        self.page.fill("#words", "My face is swollen <img src=x>")
        self.page.click("#step-2 .primary")
        self.assertIn("Get emergency help now", self.page.locator("#advice").inner_text())
        self.assertEqual(self.page.locator("#summary img").count(), 0)

    def test_sample_case_and_download(self):
        self.page.click("#sample")
        self.page.click("#step-2 .primary")
        self.assertIn("No urgent sign was recognised", self.page.locator("#advice").inner_text())
        self.assertTrue(self.page.locator("#example-ai").is_visible())
        with self.page.expect_download() as download:
            self.page.click("#save")
        self.assertIn("Inside of the left elbow", Path(download.value.path()).read_text(encoding="utf-8"))

    def test_reminder_is_a_calendar_file(self):
        self.page.click("#sample")
        self.page.click("#step-2 .primary")
        self.page.fill("#remind-date", "2030-05-04")
        with self.page.expect_download() as download:
            self.page.click("#remind")
        text = Path(download.value.path()).read_bytes().decode()
        self.assertIn("DTSTART;VALUE=DATE:20300504\r\n", text)
        self.assertNotIn("elbow", text)  # calendars are often shared

    def test_no_reminder_when_it_cannot_wait(self):
        self.page.click("#next")
        self.page.fill("#words", "The skin is hot, swollen and full of pus")
        self.page.click("#step-2 .primary")
        self.assertFalse(self.page.locator("#reminder").is_visible())

    def test_earlier_photo_is_shown_beside_the_new_one(self):
        self.page.click("#next")
        self.page.fill("#words", "A dry patch")
        self.page.click("#step-2 summary")
        for field in ("#photo", "#earlier"):
            self.page.set_input_files(field, str(build_site.DOCS / "sample.jpg"))
        self.page.fill("#earlier-date", "2 May")
        self.page.wait_for_function("document.querySelector('#photo-view').hidden === false")
        self.page.click("#step-2 .primary")
        self.assertEqual(self.page.locator("#summary figure").count(), 2)
        self.assertIn("2 May", self.page.locator("#summary").inner_text())

    def test_photo_check(self):
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            blurred = Path(folder) / "blurred.png"
            with Image.open(build_site.DOCS / "sample.jpg") as source:
                source.filter(ImageFilter.GaussianBlur(9)).save(blurred)
            self.page.click("#next")
            for path, words in ((build_site.DOCS / "sample.jpg", "clear enough"), (blurred, "blurred")):
                self.page.set_input_files("#photo", str(path))
                self.page.wait_for_function("words => document.querySelector('#photo-note').textContent.includes(words)", arg=words, timeout=5000)


if __name__ == "__main__":
    unittest.main()
