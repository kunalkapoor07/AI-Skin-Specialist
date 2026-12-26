"""Generate audio in memory by default, avoiding shared response files."""
from deepgram import DeepgramClient
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()


def convert_text_to_doctor_audio(text, output_filepath=None):
    deepgram_api_key = os.environ.get("DEEPGRAM_API_KEY")
    if not deepgram_api_key:
        raise ValueError("Missing DEEPGRAM_API_KEY in .env or environment.")
    deepgram = DeepgramClient(api_key=deepgram_api_key)
    stream = deepgram.speak.v1.audio.generate(
        text=text,
        model=os.environ.get("DEEPGRAM_TTS_MODEL", "aura-2-thalia-en"),
        encoding="mp3",
    )
    data = b"".join(stream)
    if not data:
        raise ValueError("The audio provider returned an empty response.")
    if output_filepath is None:
        return data
    output = Path(output_filepath)
    output.write_bytes(data)
    return output
