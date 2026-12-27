"""Check the vision model on your own photos. Needs GROQ_API_KEY and permission to use every photo.

Run: python -m evaluation.vision FOLDER
FOLDER/labels.csv has the columns file, skin_tone and description. Each photo is sent to Groq once.
Replies are saved to FOLDER/replies.json so that a person can judge whether they are true to the photo.
"""
import csv
import json
import sys
from collections import defaultdict
from dataclasses import asdict
from pathlib import Path

from guidance import get_guidance


def run(folder, ask=get_guidance):
    folder = Path(folder)
    with open(folder / "labels.csv", encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    replies, groups = [], defaultdict(lambda: {"photos": 0, "failed": 0, "no observation": 0, "sentences held back": 0})
    for row in rows:
        group = groups[row["skin_tone"]]
        group["photos"] += 1
        try:
            reply = ask(row["description"], folder / row["file"])
        except Exception as error:  # one bad reply should not end the run
            group["failed"] += 1
            replies.append({**row, "failed": type(error).__name__})
            continue
        group["no observation"] += not reply.visible
        group["sentences held back"] += reply.held_back
        replies.append({**row, **asdict(reply)})
    (folder / "replies.json").write_text(json.dumps(replies, indent=2, ensure_ascii=False), encoding="utf-8")
    return dict(groups)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    print(json.dumps(run(sys.argv[1]), indent=2))
