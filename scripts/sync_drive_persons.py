#!/usr/bin/env python3
"""
Synkar personmappar från Google Drive ("Personer") till Supabase (person_folders,
person_files och privat Storage-bucket 'person-files').

Regler:
- Nyckel: oföränderligt Google Drive folder-ID (tål namnbyte på mapp i Drive)
  och oföränderligt Drive file-ID.
- Bevarar befintlig koppling (user_id / linked_by / linked_at) vid omsynk.
- Hoppar över mappar som heter "Arkiverat" / "Arkiv" / "Old" samt icke-personmappar.
- GDPR-filter: kopierar INTE passfoton, ID-foton eller legitimationshandlingar.
- Grupperar filer i:
    * 'evaluations' – allt under undermapp som heter Utvärdering*
    * 'images'      – övriga bildfiler
    * 'documents'   – övriga dokument (Google Docs/Sheets/Slides exporteras till PDF)
"""

import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

PROJECT_REF = "herpjzolhsbeuirhyhqx"
SUPABASE_URL = f"https://{PROJECT_REF}.supabase.co"
DRIVE_ROOT_ID = "1CWwCuMxp8imfzHN7-ZbrMhJOviCrDrNn"  # "Personer"
BUCKET = "person-files"

SKIP_ROOT_FOLDERS = {
    "gamla",
    "old",
    "old card",
    "card 2021",
    "card 2022",
    "albin_old",
    "höör",
}

GDPR_SENSITIVE_PATTERN = re.compile(
    r"(pass|passport|passfoto|idfoto|identification|id[-_ ]?kort|legitimation|k[öo]rkort|driver[-_ ]?s?licen|personbevis)",
    re.IGNORECASE,
)

# Visuellt identifierade pass / körkort / personbevis med neutrala kameranamn (får aldrig synkas)
GDPR_BLOCKED_FILE_IDS = {
    "1Ge8o7dd3GgK_9sFpQEuzUbwAFNvEdalU",  # Albin – Personbevis (Skatteverket)
    "11RPq12-WgZ7XFpuspo5EGzwVWG-gFuLV",  # Alma – Pass
    "1CODUEwv7bwRQ88NHuSHS-uP8C7QIRT4N",  # Emma – Pass
    "1CYNNy8z0_ktkfyWDJvMBjEiecgEKI7vx",  # Emma – Pass
    "13R6AGFWSCIWJvq6jZw-0CSeOdcO9sKvg",  # Emma – Pass
    "10fmxm-s-jU_aHkVrQjw-I2O7HWv5Hli2",  # Fabiola – Pass
    "1H0tZbuBtn6S5rmqexRUgX_hzTKlz2KjW",  # Fabiola – Pass
    "1tQO-TtmuBZIeZiqFqMp4meNUFv533QOQ",  # Johao – Körkort
}

GOOGLE_EXPORT_MAP = {
    "application/vnd.google-apps.document": ("pdf", "application/pdf"),
    "application/vnd.google-apps.spreadsheet": ("pdf", "application/pdf"),
    "application/vnd.google-apps.presentation": ("pdf", "application/pdf"),
}

MIME_EXT_MAP = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
    "application/pdf": "pdf",
}


def get_service_role_key():
    for env_var in ("SUPABASE_SQL_TOKEN", "SUPABASE_ACCESS_TOKEN"):
        token = os.environ.get(env_var)
        if not token:
            continue
        req = urllib.request.Request(
            f"https://api.supabase.com/v1/projects/{PROJECT_REF}/api-keys?reveal=true",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/json",
                "User-Agent": "chae-akademi-sync/1.0",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                keys = json.loads(resp.read().decode("utf-8"))
            for k in keys:
                if k.get("name") == "service_role" and k.get("api_key"):
                    return k["api_key"]
        except urllib.error.HTTPError:
            continue
    raise RuntimeError("Could not find service_role key from Supabase Management API.")


def gdrive_ls(folder_id):
    out = subprocess.check_output(
        ["gdrive", "readonly", "ls", folder_id, "--json"], text=True
    )
    return json.loads(out)


def is_sensitive_gdpr_file(filename, rel_path, file_id=""):
    if file_id and file_id in GDPR_BLOCKED_FILE_IDS:
        return True
    return bool(GDPR_SENSITIVE_PATTERN.search(filename)) or bool(
        GDPR_SENSITIVE_PATTERN.search(rel_path)
    )


def is_skipped_sync_file(filename, mime_type=""):
    """Markdown (.md) masterloggar sparas endast i Google Drive – aldrig online."""
    low = (filename or "").lower()
    return low.endswith(".md") or (mime_type or "").lower() == "text/markdown"


def classify_group(mime_type, rel_path, filename=""):
    parts = [p.lower() for p in rel_path.split("/")[:-1]]
    low_name = (filename or rel_path.split("/")[-1]).lower()
    low_mime = (mime_type or "").lower()

    # Separat mediafolder bredvid Utvärdering räknas inte som del i utvärderingar
    if any(
        p.startswith("utvärdering_media")
        or p.startswith("utvardering_media")
        or p.startswith("matchmedia")
        or p.startswith("matchfiler")
        for p in parts
    ):
        return "evaluation_media"

    # Inuti Utvärdering*: endast HTML-presentationer räknas som 'evaluations'
    if any(p.startswith("utvärdering") or p.startswith("utvardering") for p in parts):
        if low_mime == "text/html" or low_name.endswith(".html") or low_name.endswith(".htm"):
            return "evaluations"
        return "evaluation_media"

    if low_mime.startswith("image/"):
        return "images"
    return "documents"


def safe_ext(filename, mime_type):
    if mime_type in MIME_EXT_MAP:
        return MIME_EXT_MAP[mime_type]
    _, ext = os.path.splitext(filename)
    clean = re.sub(r"[^a-z0-9]", "", ext.lower().lstrip("."))
    return clean or "bin"


def supabase_request(method, path, service_key, data=None, content_type="application/json", extra_headers=None):
    url = f"{SUPABASE_URL}{path}"
    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
    }
    if content_type:
        headers["Content-Type"] = content_type
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            body = resp.read()
            return resp.status, body
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} {method} {path}: {err_body}") from e


def main():
    service_key = get_service_role_key()
    now_iso = datetime.now(timezone.utc).isoformat()

    top_items = gdrive_ls(DRIVE_ROOT_ID)
    person_folders = []
    skipped_folders = []

    for item in top_items:
        if item.get("mimeType") != "application/vnd.google-apps.folder":
            continue
        name = (item.get("name") or "").strip()
        if name.lower() in SKIP_ROOT_FOLDERS or name.lower().startswith("arkiv"):
            skipped_folders.append(name)
            continue
        person_folders.append({"drive_folder_id": item["id"], "folder_name": name})

    print(f"Found {len(person_folders)} person folders (skipped: {', '.join(skipped_folders)})")

    # 1. Upsert person_folders (ONLY updates folder_name & last_synced_at; preserves user_id link!)
    folder_payload = [
        {
            "drive_folder_id": f["drive_folder_id"],
            "folder_name": f["folder_name"],
            "last_synced_at": now_iso,
            "updated_at": now_iso,
        }
        for f in person_folders
    ]
    supabase_request(
        "POST",
        "/rest/v1/person_folders?on_conflict=drive_folder_id",
        service_key,
        data=json.dumps(folder_payload).encode("utf-8"),
        extra_headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
    )
    print(f"Upserted {len(folder_payload)} rows into public.person_folders")

    # 2. Walk each folder, filter GDPR/archived, upload to Storage, upsert person_files
    skipped_gdpr = []
    uploaded_count = 0
    group_counts = {"images": 0, "documents": 0, "evaluations": 0, "evaluation_media": 0}
    all_synced_file_ids = set()

    with tempfile.TemporaryDirectory(prefix="chae_drive_sync_") as tmpdir:
        for pf in person_folders:
            fid = pf["drive_folder_id"]
            fname = pf["folder_name"]
            discovered = []

            def walk(cur_id, rel_prefix=""):
                for it in gdrive_ls(cur_id):
                    nm = (it.get("name") or "").strip()
                    mt = it.get("mimeType") or ""
                    rel = f"{rel_prefix}/{nm}" if rel_prefix else nm
                    if mt == "application/vnd.google-apps.folder":
                        if nm.lower().startswith("arkiv") or nm.lower() == "old":
                            continue
                        walk(it["id"], rel)
                    else:
                        if is_sensitive_gdpr_file(nm, rel, it["id"]):
                            skipped_gdpr.append(f"{fname}/{rel}")
                            continue
                        if is_skipped_sync_file(nm, mt):
                            continue
                        discovered.append(
                            {
                                "drive_file_id": it["id"],
                                "file_name": nm,
                                "mime_type": mt,
                                "relative_path": rel,
                                "modified_time": it.get("modifiedTime"),
                            }
                        )

            walk(fid)

            file_rows = []
            for f in discovered:
                file_id = f["drive_file_id"]
                orig_name = f["file_name"]
                orig_mime = f["mime_type"]
                rel_path = f["relative_path"]
                group = classify_group(orig_mime, rel_path, orig_name)

                if orig_mime in GOOGLE_EXPORT_MAP:
                    exp_fmt, target_mime = GOOGLE_EXPORT_MAP[orig_mime]
                    ext = exp_fmt
                    display_name = orig_name if orig_name.lower().endswith(f".{ext}") else f"{orig_name}.{ext}"
                    local_path = os.path.join(tmpdir, f"{file_id}.{ext}")
                    subprocess.check_call(
                        ["gdrive", "readonly", "export", file_id, local_path, "--format", exp_fmt],
                        stdout=subprocess.DEVNULL,
                    )
                else:
                    target_mime = orig_mime or "application/octet-stream"
                    ext = safe_ext(orig_name, target_mime)
                    display_name = orig_name
                    local_path = os.path.join(tmpdir, f"{file_id}.{ext}")
                    subprocess.check_call(
                        ["gdrive", "readonly", "download", file_id, "--out", local_path],
                        stdout=subprocess.DEVNULL,
                    )

                with open(local_path, "rb") as fp:
                    raw_bytes = fp.read()

                storage_path = f"{fid}/{file_id}.{ext}"
                supabase_request(
                    "POST",
                    f"/storage/v1/object/{BUCKET}/{urllib.parse.quote(storage_path)}",
                    service_key,
                    data=raw_bytes,
                    content_type=target_mime,
                    extra_headers={"x-upsert": "true"},
                )

                file_rows.append(
                    {
                        "drive_file_id": file_id,
                        "drive_folder_id": fid,
                        "file_name": display_name,
                        "mime_type": target_mime,
                        "file_group": group,
                        "relative_path": rel_path,
                        "storage_path": storage_path,
                        "size_bytes": len(raw_bytes),
                        "drive_modified_at": f["modified_time"],
                        "synced_at": now_iso,
                    }
                )
                all_synced_file_ids.add(file_id)
                group_counts[group] += 1
                uploaded_count += 1

            if file_rows:
                supabase_request(
                    "POST",
                    "/rest/v1/person_files?on_conflict=drive_file_id",
                    service_key,
                    data=json.dumps(file_rows).encode("utf-8"),
                    extra_headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
                )

    print(f"Uploaded & synced {uploaded_count} files: {group_counts}")
    print(f"GDPR-filtered (NOT copied) {len(skipped_gdpr)} files:")
    for s in skipped_gdpr:
        print(f"  - {s}")


if __name__ == "__main__":
    main()
