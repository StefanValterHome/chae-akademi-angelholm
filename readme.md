# Chae Akademi – Ängelholms Taekwondoklubb

Statisk webbapp för att träna inför gradering hos **Chae Taekwondo Ängelholm**.
Innehållet bygger direkt på:
- **GUP (9,5 Gup – 1 Gup):** `Graderingshäfte v4.02 (2026)`
- **DAN (1:a – 3:e Dan):** Graderas på klubben av Huvudinstruktör Stefan (4 Dan och uppåt av Master Ali)

Inga servrar, inga databaser och ingen inloggning krävs – allt körs direkt i webbläsaren och kan hostas helt gratis.

---

## Publicera på egen subdomän (t.ex. `akademi.engelholmstkd.se`)

### Alternativ A: Cloudflare Pages (rekommenderas – 0 kr/mån)
1. Skapa konto på [Cloudflare Pages](https://pages.cloudflare.com/) (eller koppla ett GitHub-repo med denna mapp).
2. Välj **Direct Upload** (dra och släpp hela mappen `engelholm-tkd-akademi`) eller koppla ert Git-repo (inget byggkommando behövs, root directory = `/`).
3. Under **Custom domains**, lägg till `akademi.engelholmstkd.se`.
4. Lägg till den CNAME-post Cloudflare visar i er DNS-hanterare för `engelholmstkd.se`. HTTPS/SSL aktiveras automatiskt.

### Alternativ B: GitHub Pages eller Netlify
- **Netlify:** Dra och släpp mappen till Netlify Drop → koppla `akademi.engelholmstkd.se` under *Domain management* → lägg till CNAME i er DNS.
- **GitHub Pages:** Pusha mappen till ett repo → *Settings → Pages* → välj `main` branch (`/root`) → ange Custom domain `akademi.engelholmstkd.se` + CNAME i DNS.

---

## Länka från SportAdmin (`engelholmstkd.se`)
1. **Hemsidan:** Lägg till ett nytt menyalternativ / extern länk med namnet **Akademi** (eller **Graderingshjälp**) som pekar på `https://akademi.engelholmstkd.se/`.
2. **SportAdmin-appen:** Gå till **Dokument → Lägg till → Extern länk**, klistra in `https://akademi.engelholmstkd.se/` och gör tillgänglig för *Deltagare och ledare*.

---

## Lägga till instruktionsvideos efter hand
Öppna `data/grades.js`, leta upp rätt grad (t.ex. `'8-gup'`) och lägg in YouTube-videons ID i `videos`-listan:

```js
videos: [
  { title: 'Taegeuk Il Jang – Genomgång', youtubeId: 'YOUTUBE_ID_HÄR', category: 'Poomsae' }
]
```

Videon visas då automatiskt i en mobilanpassad spelare direkt på gradsidan.
