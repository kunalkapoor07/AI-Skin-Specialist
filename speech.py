"""Speech to text with Groq, and optional spoken results with Deepgram."""
import os

from dotenv import load_dotenv

load_dotenv()


def transcribe(audio_filepath):
    from groq import Groq

    key = os.environ.get("GROQ_API_KEY")
    if not key:
        raise ValueError("Missing GROQ_API_KEY in .env or environment.")
    with open(audio_filepath, "rb") as audio:
        result = Groq(api_key=key).audio.transcriptions.create(
            file=audio, model=os.environ.get("WHISPER_MODEL", "whisper-large-v3"))
    return result.text


def read_aloud(text):
    """Return MP3 bytes, or None when no Deepgram key is set. Nothing is written to disk."""
    key = os.environ.get("DEEPGRAM_API_KEY")
    if not key:
        return None
    from deepgram import DeepgramClient

    stream = DeepgramClient(api_key=key).speak.v1.audio.generate(
        text=text, model=os.environ.get("DEEPGRAM_TTS_MODEL", "aura-2-thalia-en"), encoding="mp3")
    return b"".join(stream) or None
