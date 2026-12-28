# Skin Concern Helper

A guided page for getting a skin concern ready to show a doctor. It asks about urgent signs first, checks that the photo is usable, and writes a summary to take along. The AI part only describes what it can see. It is never asked for a diagnosis.

**[Open the live demo](https://ai-skin-specialist-three.vercel.app)**. It runs in your browser with no sign-in or key, and has a sample case. The repository is still named AI-Skin-Specialist, but this is not a specialist.

![The summary page with advice to book an appointment, two dated photos side by side and a reminder](images/summary.png)

> This gives general information, not medical advice. It has not been validated by a clinician or tested with patients. It can miss serious signs. If you are worried, contact a doctor. In an emergency, call your local emergency number.

## How it works

1. **Urgent signs.** The person ticks any of 22 signs, with injuries, burns and bites in a group of their own. An emergency sign stops the steps and shows emergency advice.
2. **Description and photo.** They type or record a description, then add a photo or a short video. The page checks the photo's size, light and sharpness. In the live demo they can add an earlier photo to show the change.
3. **Result.** The description is checked again in code. If it holds an emergency sign, nothing is sent to the vision model. Otherwise the model returns observations, everyday care and questions to ask, and code removes sentences that name a condition or a medicine, or say that care is not needed. If it can wait, the live demo offers a calendar reminder to look again.

| | Live demo | AI app |
|---|---|---|
| Urgent sign check, photo check, summary | Yes | Yes |
| Description of the photo by a vision model | A handwritten example for the sample case | Yes, with a Groq key |
| Voice recording | No | Yes, with a Groq key |
| Earlier photo beside the new one, calendar reminder | Yes | No |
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

The check was tested on 254 phrases from NHS pages ([`evaluation/nhs_cases.json`](evaluation/nhs_cases.json)). Each phrase has the urgency of the heading it sits under on its page. Some phrases are shortened. The rules were improved in rounds, and each new set was scored once before the rules were changed to fit it.

| Set | Rules used | Right level | Emergencies caught |
|---|---|---:|---:|
| Practice, 52 phrases | Original | 38 | 29 of 43 |
| Second, 62 phrases | Original | 26 | 16 of 22 |
| Second, 62 phrases | After round one | 33 | 20 of 22 |
| Third, 57 phrases | Original | 27 | 8 of 17 |
| Third, 57 phrases | After round two | 38 | 11 of 17 |
| Injuries, 41 phrases | After round two | 17 | 5 of 17 |
| **New subjects, 42 phrases** | After round two | 15 | 9 of 25 |
| **New subjects, 42 phrases** | **After round three** | **20** | **14 of 25** |

- The last two sets were chosen to be hard. They cover subjects the rules had never seen: wounds and heatstroke, then frostbite, stings, snake bites, acid, blood clots and more. Whoever wrote round three had already read the last set, so its score may flatter the rules a little.
- **On subjects it was not written for, the check still missed 11 of 25 emergencies.** This is why the tick boxes come first, and why seven signs were added to them.
- The missed wording was then added. The rules now catch every emergency in all five sets, but that is not a score on unseen text.
- A sentence-meaning model (MiniLM) was tried as a second check. It caught 3 more of those 11 and raised 5 false alarms in 15 milder phrases, so it was left out.
- None of the everyday phrases in the third set, such as "oily or greasy skin", raised an alarm. Thirteen more in the tests also pass.
- NHS wording is tidier than what people type, and the cases are in English only.

[`evaluation/cases.json`](evaluation/cases.json) has 62 more cases written for this project, including 17 AI sentences for the filter. All pass, after the rules were changed to fit them.

**Photo checks.** Sixty real close-up photos of moles and other marks were spoiled on purpose. They are a random sample of the [ISIC 2016 challenge](https://challenge.isic-archive.com/data/) test photos, which are not stored here.

| | Flagged |
|---|---:|
| As taken | 3 of 60 |
| Slightly blurred | 51 of 60 |
| Blurred | 59 of 60 |
| Badly blurred, a quarter of the light, or washed out | 60 of 60 each |

These were taken by clinics through a skin microscope, so a phone photo of a rash may behave differently. An earlier try with eight everyday pictures missed all the slight blur.

**Vision model.** It has not been evaluated. `evaluation/vision.py` is ready to run once there is a Groq key and a folder of photos with permission to use them. It reports results by skin tone and saves each reply for a person to judge.

```bash
uv run python -m evaluation.score
uv run python -m evaluation.photos FOLDER      # your own sharp photos
uv run python -m evaluation.vision FOLDER      # needs GROQ_API_KEY and labels.csv
uv run python -m unittest discover -s tests
```

The tests replace Groq and Deepgram with stand-ins, so they do not check the quality of real answers.

## Where the signs come from

The signs follow NHS pages on [anaphylaxis](https://www.nhs.uk/conditions/anaphylaxis/), [cellulitis](https://www.nhs.uk/conditions/cellulitis/), [rashes in babies and children](https://www.nhs.uk/symptoms/rashes-babies-and-children/), [Stevens-Johnson syndrome](https://www.nhs.uk/conditions/stevens-johnson-syndrome/), [melanoma](https://www.nhs.uk/conditions/melanoma-skin-cancer/symptoms/), [burns](https://www.nhs.uk/conditions/burns-and-scalds/), [cuts](https://www.nhs.uk/conditions/cuts-and-grazes/), [heatstroke](https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/), [frostbite](https://www.nhs.uk/conditions/frostbite/) and [snake bites](https://www.nhs.uk/conditions/snake-bites/). The wording is shortened. The test phrases contain public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The NHS has not reviewed this project.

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
