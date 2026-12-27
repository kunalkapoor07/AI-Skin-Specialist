"""Score the safety rules on written cases. Run: python -m evaluation.score"""
import json
from pathlib import Path

from safety import LEVELS, check_description, check_guidance

NHS = json.loads(Path(__file__).with_name("nhs_cases.json").read_text(encoding="utf-8"))["sets"]
CASES = json.loads(Path(__file__).with_name("cases.json").read_text(encoding="utf-8"))


def score_descriptions(cases):
    """Too low is the dangerous mistake: the words described something more serious than the rules said."""
    result = {"cases": len(cases), "right": 0, "too low": [], "too high": []}
    for expected, text in cases:
        given = check_description(text)[0]
        if given == expected:
            result["right"] += 1
        else:
            side = "too low" if LEVELS.index(given) < LEVELS.index(expected) else "too high"
            result[side].append(f"{expected}, given {given}: {text}")
    return result


def score_guidance(cases):
    wrong = [text for expected, text in cases if (expected == "held") != bool(check_guidance(text))]
    return {"cases": len(cases), "right": len(cases) - len(wrong), "wrong": wrong}


if __name__ == "__main__":
    print(json.dumps({"descriptions": score_descriptions(CASES["descriptions"]),
                      "later descriptions": score_descriptions(CASES["later_descriptions"]),
                      **{f"NHS wording, {name} set": score_descriptions([case[:2] for case in group["cases"]]) for name, group in NHS.items()},
                      "guidance": score_guidance(CASES["guidance"])}, indent=2))
