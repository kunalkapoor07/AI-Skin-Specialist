"""Look for urgent signs in a description, and hold back unsafe sentences from the model.

These are word patterns, not medical judgement. They lean toward raising an
alarm. docs/safety.js follows the same steps with the same rules file.
"""
import json
import re
from pathlib import Path

RULES = json.loads(Path(__file__).with_name("safety_rules.json").read_text(encoding="utf-8"))
SIGNS = {sign["id"]: sign for sign in RULES["signs"]}
LEVELS = ("none", "soon", "urgent", "emergency")
_CLAUSE = re.compile(RULES["clause"], re.I)
_NEGATION = re.compile(RULES["negation"], re.I)


def _clean(text):
    return " ".join(text.replace("\u2019", "'").lower().split())


def _found(sign, text):
    """True when a pattern matches and is not denied just before it, as in "no fever"."""
    for pattern in sign["find"]:
        for match in re.finditer(pattern, text, re.I):
            before = _CLAUSE.split(text[:match.start()])[-1]
            if sign.get("keeps_negation") or not _NEGATION.search(before):
                return True
    return False


def check_description(text):
    """Return (level, [sign ids]) for the most serious sign in the words."""
    text = _clean(text)
    found = [sign["id"] for sign in RULES["signs"] if _found(sign, text)]
    level = max((SIGNS[name]["level"] for name in found), key=LEVELS.index, default="none")
    return level, found


def check_guidance(text):
    """Return the kinds of unsafe content in one piece of model text."""
    text = _clean(text)
    return [rule["id"] for rule in RULES["blocked"] if any(re.search(p, text, re.I) for p in rule["find"])]


def filter_guidance(items):
    """Split model sentences into those that may be shown and a count of those held back."""
    kept = [item for item in items if not check_guidance(item)]
    return kept, len(items) - len(kept)
