#!/usr/bin/env python3
"""
Projektgemensam klient för Wan2.2 som körs i Google Colab (ComfyUI API via tunnel).

Läser alltid anslutningsuppgifter från miljövariabler (aldrig hårdkodade i Git):
  WAN2_API_URL    t.ex. https://xxxx.trycloudflare.com
  WAN2_API_TOKEN  valfri Bearer-token om din Colab-tunnel kräver auth

Användning:
  python wan2_colab_client.py health
  python wan2_colab_client.py run --workflow workflow_api.json --image frame1.png \
      --prompt "..." --out clip.mp4
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


def _base_url() -> str:
    url = os.environ.get("WAN2_API_URL", "").strip().rstrip("/")
    if not url:
        sys.exit("Saknar miljövariabeln WAN2_API_URL (t.ex. https://xxxx.trycloudflare.com).")
    return url


def _headers(extra: dict | None = None) -> dict:
    h: dict = {}
    token = os.environ.get("WAN2_API_TOKEN", "").strip()
    if token:
        h["Authorization"] = f"Bearer {token}"
    if extra:
        h.update(extra)
    return h


def get_json(path: str) -> dict:
    req = urllib.request.Request(f"{_base_url()}{path}", headers=_headers())
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def post_json(path: str, payload: dict) -> dict:
    req = urllib.request.Request(
        f"{_base_url()}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers=_headers({"Content-Type": "application/json"}),
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def upload_image(image_path: Path) -> str:
    boundary = "----Wan2ColabBoundary7MA4YWxk"
    mime = "image/png" if image_path.suffix.lower() == ".png" else "image/jpeg"
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="image"; filename="{image_path.name}"\r\n'
        f"Content-Type: {mime}\r\n\r\n"
    ).encode("utf-8") + image_path.read_bytes() + f"\r\n--{boundary}--\r\n".encode("utf-8")
    req = urllib.request.Request(
        f"{_base_url()}/upload/image",
        data=body,
        headers=_headers({"Content-Type": f"multipart/form-data; boundary={boundary}"}),
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))["name"]


def download_file(params: dict, dst: Path) -> None:
    qs = urllib.parse.urlencode(params)
    req = urllib.request.Request(f"{_base_url()}/view?{qs}", headers=_headers())
    with urllib.request.urlopen(req, timeout=180) as resp:
        dst.write_bytes(resp.read())


def transcode_web_mp4(src: Path, dst: Path) -> None:
    if not shutil.which("ffmpeg"):
        shutil.copy2(src, dst)
        return
    subprocess.check_call(
        [
            "ffmpeg", "-y", "-i", str(src),
            "-vf", "scale=-2:720",
            "-c:v", "libx264", "-preset", "medium", "-crf", "24",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            "-an", str(dst),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def cmd_health(_: argparse.Namespace) -> None:
    stats = get_json("/system_stats")
    dev = stats.get("devices", [{}])[0]
    print(f"OK: {_base_url()}")
    print(f"Device: {dev.get('name', 'unknown')} | VRAM free: {dev.get('vram_free', 0) / 1e9:.1f} GB")


def cmd_run(args: argparse.Namespace) -> None:
    wf = json.loads(Path(args.workflow).read_text(encoding="utf-8"))
    if args.image:
        uploaded = upload_image(Path(args.image))
        wf[args.image_node]["inputs"]["image"] = uploaded
    if args.prompt:
        wf[args.pos_node]["inputs"]["text"] = args.prompt
    if args.neg_prompt:
        wf[args.neg_node]["inputs"]["text"] = args.neg_prompt
    if "filename_prefix" in wf.get(args.save_node, {}).get("inputs", {}):
        wf[args.save_node]["inputs"]["filename_prefix"] = Path(args.out).stem

    pid = post_json("/prompt", {"prompt": wf})["prompt_id"]
    print(f"Queued prompt_id={pid}")

    start = time.time()
    while time.time() - start < args.timeout:
        hist = get_json(f"/history/{pid}")
        if pid in hist:
            outputs = hist[pid].get("outputs", {}).get(args.save_node, {})
            items = outputs.get("videos") or outputs.get("gifs") or outputs.get("images") or []
            if not items:
                sys.exit(f"Ingen video-output hittades i node {args.save_node}.")
            meta = items[0]
            raw = Path("/tmp") / f"wan2_raw_{meta['filename']}"
            download_file(
                {"filename": meta["filename"], "subfolder": meta.get("subfolder", ""), "type": meta.get("type", "output")},
                raw,
            )
            out_path = Path(args.out)
            out_path.parent.mkdir(parents=True, exist_ok=True)
            transcode_web_mp4(raw, out_path)
            print(f"Klar: {out_path} ({out_path.stat().st_size // 1024} KB)")
            return
        time.sleep(3)
    sys.exit(f"Timeout efter {args.timeout} s för prompt_id={pid}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Wan2.2 Colab API-klient")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_health = sub.add_parser("health", help="Kontrollera att Colab-tunneln svarar")
    p_health.set_defaults(func=cmd_health)

    p_run = sub.add_parser("run", help="Köa ett Wan2.2 I2V-jobb och ladda ner 720p MP4")
    p_run.add_argument("--workflow", required=True, help="Sökväg till workflow_api.json")
    p_run.add_argument("--image", help="Startbild (frame 1) för I2V")
    p_run.add_argument("--prompt", help="Positiv rörelseprompt")
    p_run.add_argument("--neg-prompt", help="Negativ prompt")
    p_run.add_argument("--out", required=True, help="Målfil (.mp4)")
    p_run.add_argument("--image-node", default="52")
    p_run.add_argument("--pos-node", default="6")
    p_run.add_argument("--neg-node", default="7")
    p_run.add_argument("--save-node", default="58")
    p_run.add_argument("--timeout", type=int, default=900)
    p_run.set_defaults(func=cmd_run)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
