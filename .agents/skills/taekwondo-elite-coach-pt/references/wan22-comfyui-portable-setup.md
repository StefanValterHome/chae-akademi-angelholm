---
name: wan22-comfyui-colab-bridge
description: Portabel guide & setup för att koppla vilket Antigravity-projekt som helst till Wan2.2 (I2V, 4-stegs Lightning LoRA och Start+Slutbild FLF2V) via ComfyUI i Google Colab — med både live HTTP-API (ngrok) och Google Drive-kö (Wan2_Queue).
---

# Wan2.2 + ComfyUI i Google Colab – Portabel Antigravity-setup

Importera denna fil (`.md`) i vilket nytt Antigravity-projekt som helst — antingen som referensfil, som en workspace-skill i `.agents/skills/wan22-comfyui-colab-bridge/SKILL.md`, eller direkt i chatten — så vet Antigravity direkt hur den ansluter till din Wan2.2-motor i Colab.

---

## 1. Arkitektur (Dual-Track, 0 extra VRAM)
En enda **ComfyUI**-instans (`http://127.0.0.1:8188`) äger Colab-GPU:n och hanterar alla jobb sekventiellt:
- **Spår A – Live ComfyUI HTTP API (ngrok):** Snabb direktkörning med realtidsstatus, kö-inspektion (`/queue`, `/history`) och direkt nedladdning (`/view`).
- **Spår B – Google Drive-kö (`MyDrive/Wan2_Queue/`):** Backup som fungerar helt utan tunnel/portar. En lätt bakgrunds-watcher i Colab bevakar `inbox/`, skickar jobben till samma `127.0.0.1:8188/prompt` och sparar färdiga `.mp4`-filer i `done/`.

---

## 2. Starta motorn i Google Colab (1 klick)
Öppna den färdiga notebooken direkt i Colab (och välj *Arkiv → Spara en kopia i Drive* första gången):
- **Colab 1-klick:** `https://colab.research.google.com/github/StefanValterHome/chae-akademi-angelholm/blob/main/.agents/skills/taekwondo-elite-coach-pt/references/wan2_comfyui_colab.ipynb`

**Rekommenderad Colab-runtime:**
- **GPU:** `NVIDIA L4` (24 GB VRAM, FP8/BF16) eller `A100` (40/80 GB) — undvik `T4` för 14B-modeller.
- **RAM:** Slå på **Mycket RAM-minne (High-RAM)**.

**Colab Secrets (nyckelikonen till vänster – aldrig hårdkodade i Git):**
- `NGROK_AUTHTOKEN` – din ngrok authtoken *(krävs bara för Spår A)*.
- `NGROK_STATIC_URL` – *(valfri)* din fasta domän, t.ex. `https://ditt-namn.ngrok-free.dev`.

Kör **Cell 1–7**. Cell 3 laddar automatiskt ner:
- `wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors` & `wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors`
- `umt5_xxl_fp8_e4m3fn_scaled.safetensors` & `wan_2.1_vae.safetensors`
- `wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors` & `wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors` *(4-stegs Lightning LoRA)*

---

## 3. Anslut från vilket Antigravity-projekt som helst

### Spara URL privat i VM:n (aldrig i ett publikt GitHub-repo!)
```bash
printf 'WAN2_API_URL=https://DIN-NGROK-DOMAN.ngrok-free.dev\nWAN2_BACKEND=comfyui\n' > ~/.wan2_colab.env
chmod 600 ~/.wan2_colab.env
```

### Hämta klient + workflows från master-repot (valfritt i nya projekt)
Filerna ligger redo i `StefanValterHome/chae-akademi-angelholm` under `.agents/skills/taekwondo-elite-coach-pt/`:
- **Klient:** `scripts/wan2_colab_client.py`
- **Workflow 1 (Snabb 4-stegs Lightning I2V, ~3–4 min på L4, 81 frames / 5,1 s):** `references/wan22_i2v_lightning_workflow_api.json`
- **Workflow 2 (Startbild + Slutbild FLF2V + 4-stegs Lightning, 81 frames / 5,1 s):** `references/wan22_flf2v_lightning_workflow_api.json`
- **Workflow 3 (Standard 20-stegs högsta kvalitet, ~14–16 min på L4, 81 frames / 5,1 s):** `references/wan22_i2v_workflow_api.json`

---

## 4. Exempelkommandon (Spår A – Direkt HTTP API)

### Hälsokontroll
```bash
python3 wan2_colab_client.py health
```

### Kör snabb 4-stegs I2V (Startbild → 5,1 s MP4)
```bash
python3 wan2_colab_client.py run \
  --workflow wan22_i2v_lightning_workflow_api.json \
  --image start_frame.jpg \
  --prompt "Static wide shot... realistic motion, locked-off tripod camera." \
  --out /tmp/output_fast.mp4
```

### Kör Startbild + Slutbild (FLF2V + 4-stegs Lightning)
```bash
python3 wan2_colab_client.py run \
  --workflow wan22_flf2v_lightning_workflow_api.json \
  --image start_frame.jpg \
  --end-image end_frame.jpg \
  --prompt "Smooth transition from start pose to exact end pose..." \
  --out /tmp/output_flf2v.mp4
```

---

## 5. Exempeljobb (Spår B – Google Drive-kö utan ngrok)
Lägg startbild (och ev. slutbild) + en `.json`-fil i **`MyDrive/Wan2_Queue/inbox/`** (samt önskad workflow-fil i **`MyDrive/Wan2_Queue/`**):

```json
{
  "id": "mitt_klipp_01",
  "workflow": "wan22_flf2v_lightning_workflow_api.json",
  "image_filename": "start_frame.jpg",
  "end_image_filename": "end_frame.jpg",
  "prompt": "Static wide shot... realistic motion.",
  "negative_prompt": "blurry, warped limbs, camera shake, text overlays, watermark",
  "image_node": "52",
  "end_image_node": "53",
  "pos_node": "6",
  "neg_node": "7",
  "save_node": "58"
}
```
Färdig `.mp4` + `.status.json` dyker upp automatiskt i **`MyDrive/Wan2_Queue/done/`** (eventuella fel hamnar i `failed/`).

---

## 6. Gemensam Node-karta (samma i alla 3 workflows)
| Node-ID | Typ | Syfte |
| :--- | :--- | :--- |
| `52` | `LoadImage` | Startbild (`--image` / `image_filename`) |
| `53` | `LoadImage` | Slutbild – endast i FLF2V (`--end-image` / `end_image_filename`) |
| `6` | `CLIPTextEncode` | Positiv rörelseprompt |
| `7` | `CLIPTextEncode` | Negativ prompt |
| `50` | `WanImageToVideo` / `WanFirstLastFrameToVideo` | Upplösning (`832×480`) och längd (`81` frames = `5,1 s` vid `16 fps`, alltid `4k+1`) |
| `58` | `VHS_VideoCombine` | Exporterar H.264 `.mp4` |

---

## 7. Säkerhet & Best Practices
- **Aldrig hemligheter i GitHub:** Spara aldrig `NGROK_AUTHTOKEN`, privata tunnel-URL:er eller personliga foton/videor i publika GitHub-repon.
- **Längdregel i Wan2.2:** `length` måste alltid följa `4k + 1` (t.ex. `49` = `3,1 s`, `81` = `5,1 s`, `97` = `6,1 s` vid `16 fps`).
- **Godkänn startbild (och ev. slutbild) först:** Generera/välj skarp 16:9-bild och bekräfta likhet innan videojobbet köas.
- **Stäng av Colab-runtime** när batchen är klar för att spara compute units.
