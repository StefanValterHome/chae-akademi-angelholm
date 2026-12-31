#!/usr/bin/env python3
"""
Projektgemensam klient för Wan2.2 som körs i Google Colab.
Stöder två backends:
  - wan2gp_gradio  (Wan2GP / WanGP via https://xxxx.gradio.live)  [auto-detekteras på gradio.live]
  - comfyui        (ComfyUI API via Cloudflare Tunnel / HTTPS)

Läser alltid anslutningsuppgifter från miljövariabler eller ~/.wan2_colab.env
(aldrig hårdkodade i det publika GitHub-repot):
  WAN2_API_URL    t.ex. https://xxxx.gradio.live eller https://xxxx.trycloudflare.com
  WAN2_API_TOKEN  valfri Bearer-token (rekommenderas vid publik tunnel)
  WAN2_BACKEND    wan2gp_gradio | comfyui (valfri, auto-detekteras)

Användning:
  python3 wan2_colab_client.py health
  python3 wan2_colab_client.py endpoints            # lista viktiga Wan2GP-endpoints
  python3 wan2_colab_client.py run --workflow workflow_api.json --image frame1.png \
      --prompt "..." --out clip.mp4                 # ComfyUI I2V
  python3 wan2_colab_client.py queue --file q.json  # ladda upp & köra Wan2GP-köfil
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

ENV_FILE = Path.home() / ".wan2_colab.env"


def _load_local_env() -> None:
    if not ENV_FILE.exists():
        return
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


def _base_url() -> str:
    _load_local_env()
    url = os.environ.get("WAN2_API_URL", "").strip().rstrip("/")
    if not url:
        sys.exit(
            "Saknar WAN2_API_URL. Sätt miljövariabeln eller spara den i ~/.wan2_colab.env "
            "(aldrig i det publika GitHub-repot)."
        )
    return url


def _backend() -> str:
    _load_local_env()
    explicit = os.environ.get("WAN2_BACKEND", "").strip().lower()
    if explicit:
        return explicit
    return "wan2gp_gradio" if "gradio.live" in _base_url().lower() else "comfyui"


def _headers(extra: dict | None = None) -> dict:
    h: dict = {}
    token = os.environ.get("WAN2_API_TOKEN", "").strip()
    if token:
        h["Authorization"] = f"Bearer {token}"
    if extra:
        h.update(extra)
    return h


def get_json(path: str, timeout: int = 30) -> dict:
    req = urllib.request.Request(f"{_base_url()}{path}", headers=_headers())
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def post_json(path: str, payload: dict, timeout: int = 60) -> dict:
    req = urllib.request.Request(
        f"{_base_url()}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers=_headers({"Content-Type": "application/json"}),
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8").strip()
        return json.loads(raw) if raw else {}


def upload_multipart(path: str, field_name: str, file_path: Path) -> bytes:
    boundary = "----Wan2ColabBoundary7MA4YWxk"
    ext = file_path.suffix.lower()
    mime = (
        "image/png" if ext == ".png"
        else "image/jpeg" if ext in (".jpg", ".jpeg")
        else "application/json" if ext == ".json"
        else "application/octet-stream"
    )
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="{field_name}"; filename="{file_path.name}"\r\n'
        f"Content-Type: {mime}\r\n\r\n"
    ).encode("utf-8") + file_path.read_bytes() + f"\r\n--{boundary}--\r\n".encode("utf-8")
    req = urllib.request.Request(
        f"{_base_url()}{path}",
        data=body,
        headers=_headers({"Content-Type": f"multipart/form-data; boundary={boundary}"}),
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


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
    url = _base_url()
    be = _backend()
    if be == "wan2gp_gradio":
        info = get_json("/gradio_api/info", timeout=20)
        eps = info.get("named_endpoints", {})
        print(f"OK ({be}): {url}")
        print(f"Gradio endpoints: {len(eps)}")
        for ep in ("/load_queue_action", "/process_tasks", "/_on_upload", "/init_generate"):
            print(f"  - {ep}: {'yes' if ep in eps else 'no'}")
    else:
        stats = get_json("/system_stats")
        dev = stats.get("devices", [{}])[0]
        print(f"OK ({be}): {url}")
        print(f"Device: {dev.get('name', 'unknown')} | VRAM free: {dev.get('vram_free', 0) / 1e9:.1f} GB")


def cmd_endpoints(_: argparse.Namespace) -> None:
    info = get_json("/gradio_api/info", timeout=20)
    for k in sorted(info.get("named_endpoints", {}).keys()):
        if any(w in k.lower() for w in ("queue", "task", "generate", "upload", "gallery")):
            print(k)


def cmd_queue(args: argparse.Namespace) -> None:
    if _backend() != "wan2gp_gradio":
        sys.exit("queue-kommandot är avsett för wan2gp_gradio.")
    qfile = Path(args.file)
    if not qfile.exists():
        sys.exit(f"Fil saknas: {qfile}")
    # 1. Ladda upp köfil till Gradio
    up = json.loads(upload_multipart("/gradio_api/upload", "files", qfile).decode("utf-8"))
    remote_path = up[0] if isinstance(up, list) else up
    file_data = {"path": remote_path, "orig_name": qfile.name, "meta": {"_type": "gradio.FileData"}}
    # 2. Ladda in kön i Wan2GP
    ev = post_json("/gradio_api/call/load_queue_action", {"data": [file_data]})
    print(f"Loaded queue event_id={ev.get('event_id')} (remote={remote_path})")
    # 3. Starta körning om --start angivits
    if args.start:
        ev2 = post_json("/gradio_api/call/process_tasks", {"data": []})
        print(f"Started process_tasks event_id={ev2.get('event_id')}")


def cmd_run(args: argparse.Namespace) -> None:
    if _backend() != "comfyui":
        sys.exit(
            "Din aktiva backend är wan2gp_gradio. Använd 'queue --file <wan2gp_queue.json>' "
            "för Wan2GP eller sätt WAN2_BACKEND=comfyui för ComfyUI."
        )
    wf = json.loads(Path(args.workflow).read_text(encoding="utf-8"))
    if args.image:
        up = json.loads(upload_multipart("/upload/image", "image", Path(args.image)).decode("utf-8"))
        wf[args.image_node]["inputs"]["image"] = up["name"]
    if getattr(args, "end_image", None):
        up_end = json.loads(upload_multipart("/upload/image", "image", Path(args.end_image)).decode("utf-8"))
        wf[args.end_image_node]["inputs"]["image"] = up_end["name"]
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
            raw.unlink(missing_ok=True)
            try:
                post_json("/history", {"delete": [pid]})
            except Exception:
                pass
            print(f"Klar: {out_path} ({out_path.stat().st_size // 1024} KB)")
            return
        time.sleep(3)
    sys.exit(f"Timeout efter {args.timeout} s för prompt_id={pid}")


def _gdrive_json(cmd: list[str]) -> list | dict:
    out = subprocess.check_output(["gdrive", *cmd, "--json"], text=True)
    return json.loads(out)


def cmd_cleanup(args: argparse.Namespace) -> None:
    dry = args.dry_run

    # 1. ComfyUI history & cache cleanup (if online)
    if not args.skip_comfy:
        try:
            url = _base_url()
            if _backend() == "comfyui":
                if dry:
                    print(f"[DRY-RUN] Would clear ComfyUI history & free memory on {url}")
                else:
                    post_json("/history", {"clear": True}, timeout=15)
                    post_json("/free", {"unload_models": False, "free_memory": True}, timeout=15)
                    print(f"ComfyUI rensad (history + cache): {url}")
        except Exception as e:
            print(f"ComfyUI offline/skippad ({e})")

    # 2. Local temp files cleanup
    removed_local = 0
    for pattern in ("wan2_raw_*", "comfy_out_*"):
        for fp in Path("/tmp").glob(pattern):
            if dry:
                print(f"[DRY-RUN] Would delete local {fp}")
            else:
                fp.unlink(missing_ok=True)
            removed_local += 1
    if removed_local:
        print(f"Lokala tempfiler {'hittade' if dry else 'borttagna'}: {removed_local}")

    # 3. Google Drive Wan2_Queue cleanup (safe trash, keeps folders & workflow JSONs)
    if args.drive_queue:
        if not shutil.which("gdrive"):
            sys.exit("gdrive CLI saknas i PATH.")
        root_id = args.queue_folder_id
        if not root_id:
            found = _gdrive_json(["readonly", "search", "--name-exact", "Wan2_Queue", "--type", "folder"])
            items = found if isinstance(found, list) else found.get("files", [])
            if not items:
                print("Ingen mapp 'Wan2_Queue' hittades i Drive.")
                return
            root_id = items[0]["id"]

        subs = _gdrive_json(["readonly", "ls", root_id])
        sub_list = subs if isinstance(subs, list) else subs.get("files", [])
        sub_map = {f["name"]: f["id"] for f in sub_list if f.get("mimeType") == "application/vnd.google-apps.folder"}

        # Check active jobs before touching inbox images
        active_jsons = 0
        for check_sub in ("inbox", "processing"):
            if check_sub in sub_map:
                fs = _gdrive_json(["readonly", "ls", sub_map[check_sub]])
                flist = fs if isinstance(fs, list) else fs.get("files", [])
                active_jsons += sum(1 for f in flist if f["name"].endswith(".json"))

        targets = ["done"]
        if not args.keep_failed:
            targets.append("failed")
        if active_jsons == 0 and "inbox" in sub_map:
            targets.append("inbox")
        elif active_jsons > 0:
            print(f"Hoppar över inbox/ ({active_jsons} pågående/väntande jobb hittades).")

        trashed = 0
        for sub_name in targets:
            sid = sub_map.get(sub_name)
            if not sid:
                continue
            fs = _gdrive_json(["readonly", "ls", sid])
            flist = fs if isinstance(fs, list) else fs.get("files", [])
            for f in flist:
                if f.get("mimeType") == "application/vnd.google-apps.folder":
                    continue
                if dry:
                    print(f"[DRY-RUN] Would trash Wan2_Queue/{sub_name}/{f['name']} ({f['id']})")
                else:
                    subprocess.check_call(["gdrive", "mutate", "trash", f["id"]], stdout=subprocess.DEVNULL)
                    print(f"Städade (Drive Papperskorg): Wan2_Queue/{sub_name}/{f['name']}")
                trashed += 1
        print(f"Wan2_Queue klar: {trashed} fil(er) {'skulle städas' if dry else 'flyttade till papperskorgen'}.")


def main() -> None:
    ap = argparse.ArgumentParser(description="Wan2.2 / Wan2GP Colab API-klient")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_health = sub.add_parser("health", help="Kontrollera att Colab-servern svarar")
    p_health.set_defaults(func=cmd_health)

    p_eps = sub.add_parser("endpoints", help="Lista kö-/video-endpoints på Wan2GP Gradio")
    p_eps.set_defaults(func=cmd_endpoints)

    p_q = sub.add_parser("queue", help="Ladda upp en Wan2GP-köfil (JSON/ZIP)")
    p_q.add_argument("--file", required=True, help="Sökväg till köfil")
    p_q.add_argument("--start", action="store_true", help="Kalla även /process_tasks direkt")
    p_q.set_defaults(func=cmd_queue)

    p_run = sub.add_parser("run", help="Köa ett ComfyUI Wan2.2 I2V/FLF2V-jobb och ladda ner MP4")
    p_run.add_argument("--workflow", required=True, help="Sökväg till workflow_api.json")
    p_run.add_argument("--image", help="Startbild (frame 1) för I2V/FLF2V")
    p_run.add_argument("--end-image", help="Valfri slutbild (last frame) för FLF2V")
    p_run.add_argument("--prompt", help="Positiv rörelseprompt")
    p_run.add_argument("--neg-prompt", help="Negativ prompt")
    p_run.add_argument("--out", required=True, help="Målfil (.mp4)")
    p_run.add_argument("--image-node", default="52")
    p_run.add_argument("--end-image-node", default="53")
    p_run.add_argument("--pos-node", default="6")
    p_run.add_argument("--neg-node", default="7")
    p_run.add_argument("--save-node", default="58")
    p_run.add_argument("--timeout", type=int, default=900)
    p_run.set_defaults(func=cmd_run)

    p_clean = sub.add_parser("cleanup", help="Städa bort temporära filer i ComfyUI, lokalt och Wan2_Queue i Drive")
    p_clean.add_argument("--drive-queue", action="store_true", help="Flytta klara/överblivna filer i Wan2_Queue till Drive Papperskorg")
    p_clean.add_argument("--queue-folder-id", help="Valfritt Drive folder-ID för Wan2_Queue")
    p_clean.add_argument("--keep-failed", action="store_true", help="Låt filer i Wan2_Queue/failed ligga kvar")
    p_clean.add_argument("--skip-comfy", action="store_true", help="Hoppa över rensning av ComfyUI history/cache")
    p_clean.add_argument("--dry-run", action="store_true", help="Visa bara vad som skulle städas utan att radera")
    p_clean.set_defaults(func=cmd_cleanup)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
