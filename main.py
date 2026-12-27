"""Skin Concern Helper: a guided screen that checks for urgent signs before anything else."""
from datetime import date
from pathlib import Path
from tempfile import mkdtemp

import gradio as gr

from guidance import get_guidance
from media_pipeline import DemoMediaError, prepare_visual
from photo import photo_problems
from safety import LEVELS, RULES, SIGNS, check_description
from speech import read_aloud, transcribe

TITLE = "Skin Concern Helper"
NOTICE = RULES["notice"]
ADVICE = RULES["advice"]
LABELS = {sign["label"]: sign["id"] for sign in RULES["signs"]}
EMERGENCY = [sign["label"] for sign in RULES["signs"] if sign["level"] == "emergency"]
OTHER = [sign["label"] for sign in RULES["signs"] if sign["level"] != "emergency"]


def advice_text(level, signs=()):
    heading, words = ADVICE[level]
    lines = [f"## {heading}", words]
    if signs:
        lines.append("Because of: " + "; ".join(SIGNS[name]["label"].lower() for name in signs) + ".")
    return "\n\n".join(lines)


def check_signs(emergency, other):
    """Step 1. An emergency sign ends the visit here, before any photo or AI."""
    if emergency:
        return gr.Walkthrough(selected=1), gr.Markdown(advice_text("emergency", [LABELS[x] for x in emergency]), visible=True), other
    return gr.Walkthrough(selected=2), gr.Markdown(visible=False), other


def check_photo(path):
    if not path:
        return ""
    try:
        problems = photo_problems(path)
    except OSError:
        return "This photo could not be opened. Try a JPEG or PNG file."
    return "\n\n".join(problems) or "The photo looks clear enough to use."


def summary_text(description, level, signs, guidance=None):
    heading, words = ADVICE[level]
    parts = [f"Skin concern summary, {date.today():%d %B %Y}", "", "In my words", description, "", "Urgency check",
             f"{heading}. {words}", *(f"- {SIGNS[name]['label']}" for name in signs)]
    if guidance:
        for title, items in (("Visible in the picture (AI)", guidance.visible), ("General care (AI)", guidance.general_care),
                             ("Questions to ask (AI)", guidance.ask_clinician)):
            if items:
                parts += ["", title, *(f"- {item}" for item in items)]
    return "\n".join([*parts, "", NOTICE]) + "\n"


def result_text(description, level, signs, guidance=None):
    parts = [advice_text(level, signs)]
    if guidance:
        for title, items in (("What the AI could see", guidance.visible), ("General care", guidance.general_care),
                             ("Questions to ask a clinician", guidance.ask_clinician)):
            if items:
                parts.append(f"### {title}\n\n" + "\n".join(f"- {item}" for item in items))
        if guidance.held_back:
            parts.append(f"{guidance.held_back} AI {'sentence was' if guidance.held_back == 1 else 'sentences were'} "
                         "left out because it named a condition, a medicine, or said care was not needed.")
    parts.append(f"### What you said\n\n{escape_markdown(description)}")
    parts.append(NOTICE)
    return "\n\n".join(parts)


def escape_markdown(text):
    return "".join(f"\\{letter}" if letter in "\\`*_{}[]()<>#+-.!|~$" else letter for letter in text)


def process(text, audio, image, video, consent, ticked):
    """Step 2. The urgency check runs first, and an emergency never reaches the vision model."""
    typed = (text or "").strip()
    level, signs = check_description(typed)
    if level == "emergency":  # said before asking for a photo or permission
        return finish(typed, level, signs)
    try:
        with prepare_visual(audio, image, video, demo_consent=consent) as (visual, kind):
            description = " ".join(filter(None, (typed, transcribe(audio).strip() if audio else "")))
            if not description:
                raise DemoMediaError("Type or record a short description first.")
            level, signs = check_description(description)
            chosen = [LABELS[label] for label in ticked or []]
            signs = list(dict.fromkeys([*chosen, *signs]))
            level = max([level, *(SIGNS[name]["level"] for name in chosen)], key=LEVELS.index)
            guidance = None if level == "emergency" else get_guidance(description, visual, visual_kind=kind)
    except DemoMediaError as error:
        # These messages are written for the reader. Anything else could expose provider details.
        raise gr.Error(str(error)) from None
    except Exception:
        raise gr.Error("The photo could not be processed or the AI provider could not be reached. "
                       "If you are worried, contact a clinician instead of waiting.") from None
    return finish(description, level, signs, guidance)


def finish(description, level, signs, guidance=None):
    audio_reply = None
    if guidance:
        try:
            audio_reply = read_aloud(". ".join([ADVICE[level][0], ADVICE[level][1], *guidance.general_care, NOTICE]))
        except Exception:  # speech is an extra, so the written result is still shown
            audio_reply = None
    path = Path(mkdtemp(prefix="skin_summary_")) / "skin-concern-summary.txt"
    path.write_text(summary_text(description, level, signs, guidance), encoding="utf-8")
    return (gr.Walkthrough(selected=3), result_text(description, level, signs, guidance),
            gr.Audio(audio_reply, visible=bool(audio_reply)), str(path))


with gr.Blocks(title=TITLE, delete_cache=(3600, 3600)) as iface:
    gr.Markdown(f"# {TITLE}\n\n{NOTICE}")
    ticked_state = gr.State([])
    with gr.Walkthrough(selected=1) as steps:
        with gr.Step("Urgent signs", id=1):
            emergency_input = gr.CheckboxGroup(EMERGENCY, label="Do you have any of these now?")
            other_input = gr.CheckboxGroup(OTHER, label="Or any of these?")
            stop_message = gr.Markdown(visible=False)
            next_button = gr.Button("None of the first list, continue", variant="primary")
        with gr.Step("Description and photo", id=2):
            with gr.Row():
                with gr.Column():
                    text_input = gr.Textbox(label="Describe your concern", lines=5, max_length=2000,
                                            placeholder="Where it is, when it started, how it feels, and what has changed.")
                    audio_input = gr.Audio(sources=["microphone", "upload"], type="filepath", label="Or say it (optional)")
                with gr.Column(), gr.Tabs():
                    with gr.Tab("Photo"):
                        image_input = gr.Image(type="filepath", label="Photo", height=280)
                        photo_note = gr.Markdown()
                    with gr.Tab("Short video"):
                        video_input = gr.Video(label="Video, up to 60 seconds", height=280)
                        gr.Markdown("Up to three still frames are used, not the whole video.")
            consent_input = gr.Checkbox(label="This is my own photo or I have permission to share it.")
            gr.Markdown("Groq receives your recording, description and photo. If spoken results are set up, Deepgram receives the result text. "
                        "This app cannot control how long they keep it.")
            submit_button = gr.Button("Get information", variant="primary")
        with gr.Step("Result", id=3):
            result_output = gr.Markdown()
            audio_output = gr.Audio(label="Listen", type="filepath", visible=False)
            file_output = gr.DownloadButton("Download a summary for your appointment")
            again_button = gr.Button("Start again")

    next_button.click(check_signs, [emergency_input, other_input], [steps, stop_message, ticked_state])
    image_input.change(check_photo, image_input, photo_note)
    submit_button.click(process, [text_input, audio_input, image_input, video_input, consent_input, ticked_state],
                        [steps, result_output, audio_output, file_output])
    again_button.click(lambda: (gr.Walkthrough(selected=1), [], [], "", None, None, None, False, "", "", None),
                       outputs=[steps, emergency_input, other_input, text_input, audio_input, image_input, video_input,
                                consent_input, photo_note, result_output, audio_output])


if __name__ == "__main__":
    iface.launch(debug=False, share=False, theme=gr.themes.Soft(primary_hue="teal"))
