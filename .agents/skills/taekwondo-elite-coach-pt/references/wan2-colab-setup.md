# Wan2.2 i Google Colab – Projektintegration

Använd denna setup för att ge hela projektet (`chae-akademi-angelholm` / `taekwondo-elite-coach-pt`) säker åtkomst till din Wan2.2-modell som körs i Google Colab — **utan** att lagra hemligheter eller elevvideor i det publika GitHub-repot.

> **Rekommenderad notebook (Dual-Track):** [wan2_comfyui_colab.ipynb](wan2_comfyui_colab.ipynb) — kör **ComfyUI** som enda GPU-motor (`127.0.0.1:8188`) med både **Spår A** (ngrok HTTP API för `wan2_colab_client.py`) och **Spår B** (Google Drive-kö `Wan2_Queue/inbox/` → `done/`). Använder endast Colab Secrets (`NGROK_AUTHTOKEN`, valfri `NGROK_STATIC_URL`).

## 1. Exponera Colab via Cloudflare Tunnel (klistra in som ny cell i Colab)

Om Wan2.2 körs via **ComfyUI** på port `8188` i Colab:

```python
# Installera cloudflared i Colab (engång per session)
!wget -q -O /usr/local/bin/cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
!chmod +x /usr/local/bin/cloudflared

# Starta snabb HTTPS-tunnel till ComfyUI (eller byt port om du kör annat API)
import subprocess, re, time
proc = subprocess.Popen(
    ["cloudflared", "tunnel", "--url", "http://127.0.0.1:8188", "--no-autoupdate"],
    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
)
for _ in range(40):
    line = proc.stdout.readline()
    m = re.search(r"https://[a-z0-9-]+\.trycloudflare\.com", line)
    if m:
        print("WAN2_API_URL =", m.group(0))
        break
    time.sleep(0.5)
```

> **Säkerhet:** `trycloudflare.com`-länken slumpas varje gång Colab startas om. Dela **aldrig** elevnamn eller känsliga URL:er i det publika GitHub-repot. Om du lägger på en Bearer-token (rekommenderas via en liten reverse proxy/FastAPI-wrapper), spara den som miljövariabeln `WAN2_API_TOKEN`.

## 2. Anslut från Antigravity / projektet

Sätt dessa miljövariabler (sessionens URL + valfri token):
- `WAN2_API_URL` = din `https://xxxx.trycloudflare.com`-URL från Colab-cellen
- `WAN2_API_TOKEN` = valfri token (endast om du skyddar endpointen med Bearer auth)

Testa anslutningen:
```bash
python3 .agents/skills/taekwondo-elite-coach-pt/scripts/wan2_colab_client.py health
```

## 3. Generera & publicera en sekvensanimation (I2V)

```bash
python3 .agents/skills/taekwondo-elite-coach-pt/scripts/wan2_colab_client.py run \
  --workflow workflow_api.json \
  --image inputs/emma_sc01_fix_frame1.png \
  --prompt "Static side-profile shot..." \
  --out /tmp/EMMA_SC01_FIX.mp4
```

Därefter enligt `taekwondo-match-presentation-sync`:
1. Ladda upp `.mp4`-filen till elevens **`Utvärdering_Media/`**-mapp i Google Drive (aldrig i GitHub!).
2. Bädda in med `<video controls loop muted playsinline preload="metadata" data-drive-file-id="<ID>"></video>` i elevens HTML-utvärdering.
3. Synka mot privat Supabase Storage via `scripts/sync_drive_persons.py`.

## Notering om Gradio / Diffusers i Colab
Om din Colab kör **Gradio** eller ett eget **FastAPI/Diffusers**-skript (t.ex. `WanPipeline`) i stället för ComfyUI:
- Skicka API-länken (`.gradio.live` eller `trycloudflare.com`) + vilken endpoint/parametrar den tar (`image`, `prompt`, `num_frames`, `fps`), så anpassar vi `wan2_colab_client.py` direkt.
