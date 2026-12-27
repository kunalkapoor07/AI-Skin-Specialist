# AI Skin Specialist

A guided page for getting a skin concern ready to show a doctor. It asks about urgent signs first, checks that the photo is usable, and writes a summary to take along. The AI part only describes what it can see. It is never asked for a diagnosis.

**[Open the live demo](https://kunalkapoor07.github.io/AI-Skin-Specialist/)**. It runs in your browser with no sign-in or key, and has a sample case.

> This gives general information, not medical advice. It has not been validated by a clinician or tested with patients. It can miss serious signs. If you are worried, contact a doctor. In an emergency, call your local emergency number.

## How it works

1. **Urgent signs.** The person ticks any of 13 signs. An emergency sign stops the steps and shows emergency advice.
2. **Description and photo.** They type or record a description, then add a photo or a short video. The page checks the photo's size, light and sharpness.
3. **Result.** The description is checked again in code. If it holds an emergency sign, nothing is sent to the vision model. Otherwise the model returns observations, everyday care and questions to ask, and code removes sentences that name a condition or a medicine, or say that care is not needed.

| | Live demo | AI app |
|---|---|---|
| Urgent sign check, photo check, summary | Yes | Yes |
| Description of the photo by a vision model | A handwritten example for the sample case | Yes, with a Groq key |
| Voice recording | No | Yes, with a Groq key |
| Read the result aloud | No | Yes, with a Deepgram key |
| Where your data goes | It stays in the browser | Photo and recording go to Groq, result text goes to Deepgram |

The two versions share [`safety_rules.json`](safety_rules.json), and a test compares their answers.

## Run the AI app

You need Python 3.11 or newer, [uv](https://docs.astral.sh/uv/) and a [Groq](https://console.groq.com) key. FFmpeg is needed only for video.

```bash
cp sample.env .env      # then add your GROQ_API_KEY
uv sync
uv run python main.py
```

Open http://127.0.0.1:7860. `DEEPGRAM_API_KEY` is optional. `GROQ_MODEL`, `WHISPER_MODEL` and `DEEPGRAM_TTS_MODEL` change the models.

Use only pictures and recordings you have permission to share. Limits are 10 MB for a photo, 20 MB for a recording, and 50 MB or 60 seconds for a video. A video is reduced to at most three still frames.

## How well the safety check works

[`evaluation/cases.json`](evaluation/cases.json) has 62 cases written for this project: 45 descriptions and 17 AI sentences.

| When | Result |
|---|---|
| First run on 20 descriptions written after the rules | 14 right. All 6 misses were rated too low, and one was an emergency |
| After fixing those patterns | All 62 pass |

The second row is not a score on unseen text, because the rules were changed to pass those cases. Expect the check to miss wording it has not seen, which is why the tick boxes come first. The cases are in English only.

The vision model has not been evaluated. That needs a Groq key and photos with permission to use them, across a range of skin tones.

```bash
uv run python -m evaluation.score
uv run python -m unittest discover -s tests
```

The tests replace Groq and Deepgram with stand-ins, so they do not check the quality of real answers.

## Where the signs come from

The signs follow NHS pages on [anaphylaxis](https://www.nhs.uk/conditions/anaphylaxis/), [cellulitis](https://www.nhs.uk/conditions/cellulitis/), [rashes in babies and children](https://www.nhs.uk/symptoms/rashes-babies-and-children/), [Stevens-Johnson syndrome](https://www.nhs.uk/conditions/stevens-johnson-syndrome/) and [melanoma](https://www.nhs.uk/conditions/melanoma-skin-cancer/symptoms/). The wording is shortened. The NHS has not reviewed this project.

## Files

| File | What it does |
|---|---|
| `main.py` | The three-step AI app |
| `safety.py`, `safety_rules.json` | Urgent signs and the filter on AI text |
| `guidance.py` | Asks the vision model and checks its reply |
| `photo.py`, `media_pipeline.py` | Photo checks, file limits and video frames |
| `speech.py` | Transcription and reading aloud |
| `docs/` | The live demo. Run `uv run python build_site.py` after changing the rules |
| `free_text_to_speech.py` | A separate speech experiment. The app does not use it |
