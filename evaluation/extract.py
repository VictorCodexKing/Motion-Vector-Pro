"""Extracts landmark fixtures from Clips (ticket 02, spec.md § Evaluation harness).

Writes evaluation/fixtures/<clip_id>.json for every manifest Clip found in the clips folder: upright Pose Frames
(src/pose/poseFrame.ts) from MediaPipe Pose Landmarker in VIDEO mode with the Full model. A fixture is redone only
when it is missing or stale: a different Pose Model, extractor version, or Clip size or mtime.

Usage: npm run extract [-- --clips DIR]
"""

import argparse
import csv
import hashlib
import json
import sys
from pathlib import Path

import cv2
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions
from mediapipe.tasks.python.vision import PoseLandmarker, PoseLandmarkerOptions, RunningMode

# Bump when the fixture content changes for the same Clip and Pose Model, so old fixtures go stale.
EXTRACTOR_VERSION = 1
EVALUATION = Path(__file__).resolve().parent
ROOT = EVALUATION.parent


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--clips", type=Path, default=EVALUATION / "clips", help="folder holding the Clip videos")
    clips_dir = parser.parse_args().clips

    pose_model = json.loads((EVALUATION / "pose-model.json").read_text(encoding="utf-8"))
    model_path = ROOT / "assets" / "models" / pose_model["model"]
    if mp.__version__ != pose_model["mediapipe"]:
        sys.exit(f"mediapipe {mp.__version__} is installed but pose-model.json says {pose_model['mediapipe']}")
    if hashlib.sha256(model_path.read_bytes()).hexdigest() != pose_model["sha256"]:
        sys.exit(f"{model_path} does not match the sha256 in pose-model.json")

    out_dir = EVALUATION / "fixtures"
    out_dir.mkdir(exist_ok=True)
    with open(EVALUATION / "manifest.csv", newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    for row in rows:
        clip = clips_dir / row["file"]
        if not clip.is_file():
            continue
        stat = clip.stat()
        # Only the file name: fixtures are committed, and the path would leak the user's folders.
        stamp = {
            "poseModel": pose_model,
            "extractorVersion": EXTRACTOR_VERSION,
            "clip": {"file": row["file"], "size": stat.st_size, "mtimeMs": int(stat.st_mtime * 1000)},
        }
        out = out_dir / f"{row['clip_id']}.json"
        if is_fresh(out, stamp):
            print(f"{row['clip_id']}: up to date")
            continue
        frames = extract(clip, model_path)
        found = sum(1 for frame in frames if frame["landmarks"])
        write_fixture(out, {"clipId": row["clip_id"], **stamp}, frames)
        print(f"{row['clip_id']}: {len(frames)} Pose Frames, person found in {found}, {out.stat().st_size:,} bytes")


def is_fresh(out: Path, stamp: dict) -> bool:
    if not out.exists():
        return False
    fixture = json.loads(out.read_text(encoding="utf-8"))
    return all(fixture.get(key) == value for key, value in stamp.items())


def extract(clip: Path, model_path: Path) -> list:
    capture = cv2.VideoCapture(str(clip))
    if not capture.isOpened():
        sys.exit(f"cannot open {clip}")
    # OpenCV rotates decoded frames by the Clip's rotation metadata, so Pose Frames come out upright (DESIGN.md §3.1).
    capture.set(cv2.CAP_PROP_ORIENTATION_AUTO, 1)
    options = PoseLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(model_path)),
        running_mode=RunningMode.VIDEO,
        num_poses=1,
    )
    frames = []
    last_ms = -1
    with PoseLandmarker.create_from_options(options) as landmarker:
        while True:
            ok, bgr = capture.read()
            if not ok:
                break
            # Phone video can have a variable frame rate, so use each frame's own time; VIDEO mode needs it increasing.
            timestamp_ms = max(round(capture.get(cv2.CAP_PROP_POS_MSEC)), last_ms + 1)
            last_ms = timestamp_ms
            image = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
            result = landmarker.detect_for_video(image, timestamp_ms)
            height, width = bgr.shape[:2]
            frames.append({
                "timestampMs": timestamp_ms,
                "aspectRatio": r4(width / height),
                "orientation": "portrait" if height > width else "landscape",
                "landmarks": [
                    {"x": r4(n.x), "y": r4(n.y), "wx": r4(w.x), "wy": r4(w.y), "wz": r4(w.z), "visibility": r4(n.visibility or 0)}
                    for n, w in zip(result.pose_landmarks[0], result.pose_world_landmarks[0])
                ] if result.pose_landmarks else [],
            })
    capture.release()
    return frames


def r4(x: float) -> float:
    """4 decimals keeps fixtures commit-sized (about 0.1 mm in world coordinates, 0.2 px in a 1080p image)."""
    return round(x, 4)


def write_fixture(out: Path, head: dict, frames: list) -> None:
    """Compact JSON with one Pose Frame per line, so fixture diffs stay readable."""
    compact = {"separators": (",", ":")}
    lines = ",\n".join(json.dumps(frame, **compact) for frame in frames)
    out.write_text(json.dumps(head, **compact)[:-1] + ',"frames":[\n' + lines + "\n]}\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
