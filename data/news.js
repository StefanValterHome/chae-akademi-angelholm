/**
 * Nyhetsflöde för Chae Taekwondo Ängelholm
 * Hämtat från klubbens officiella kanaler (engelholmstkd.se & Facebook)
 */

export const CLUB_FACEBOOK_URL = 'https://www.facebook.com/EngelholmsTaeKwonDo/';
export const CLUB_SITE_URL = 'https://engelholmstkd.se/';

export const CLUB_NEWS = [
  {
    id: 'news-akademi-launch',
    date: '2026-12-15',
    category: 'Akademi',
    title: 'Nu är Chae Akademi live med mönstervideos, quiz, prov & tävlingsregler!',
    summary:
      'Alla medlemmar kan nu träna koreanska glosor, titta på samtliga Poomsae-filmer (9,5 Gup till 9:e Dan), läsa WT:s tävlingsregler och göra riktiga graderingsprov online inför kommande gradering.',
    source: 'Chae Akademi · Ängelholm',
    link: '#/prov',
    linkLabel: 'Gå till Graderingsprov →'
  },
  {
    id: 'news-ht2026',
    date: '2026-08-17',
    category: 'Träning',
    title: 'Höstterminen 2026 – träningstider & grupper',
    summary:
      'Höstterminen drar igång för alla grupper: Barn (-9 år) mån & ons 17:00–18:00, Barn (9–13 år) mån & ons 18:00–19:00, Vuxna (13+) mån & ons 19:00–20:30, Kamp tis & tors 17:00–18:15 samt Grundteknik/styrka fredagar 17:30–18:30.',
    source: 'engelholmstkd.se',
    link: CLUB_SITE_URL,
    linkLabel: 'Se hela schemat på engelholmstkd.se ↗',
    external: true
  },
  {
    id: 'news-arsmote-2026',
    date: '2026-04-08',
    category: 'Förening',
    title: 'Årsmöte 2026 i lokalen',
    summary:
      'Kallelse till årsmöte för 2026 den 3 maj kl. 16:30 i träningslokalen. Medlemmar och målsmän hälsas varmt välkomna!',
    source: 'engelholmstkd.se',
    link: CLUB_FACEBOOK_URL,
    linkLabel: 'Följ klubben på Facebook ↗',
    external: true
  },
  {
    id: 'news-vm-2026',
    date: '2026-01-05',
    category: 'Tävling',
    title: 'Fabiola och Emma uttagna till Junior-VM 2026!',
    summary:
      'Stort grattis till Fabiola Danielsson och Emma Kelc som tagits ut att representera Sverige vid juniorvärldsmästerskapen! Fabiola avslutade 2025 som svensk mästarinna och Emma rankades topp 10 i Europa efter flera internationella guld.',
    source: 'engelholmstkd.se / Facebook',
    link: CLUB_FACEBOOK_URL,
    linkLabel: 'Se inlägg & bilder på Facebook ↗',
    external: true
  },
  {
    id: 'news-nm-2025',
    date: '2025-01-27',
    category: 'Tävling',
    title: 'Medaljskörd på Nordiska Mästerskapen – 1:a plats Best Nation Kyorugi',
    summary:
      'Tre tävlande från Ängelholm och tre medaljer: Emma Kelc (Guld), Fabiola Danielsson (Silver) och Altin Shkupolli (Brons). Tillsammans med övriga svenska klubbar tog Sverige hem 1:a plats som Best Nation i Kyorugi!',
    source: 'engelholmstkd.se / Facebook',
    link: CLUB_FACEBOOK_URL,
    linkLabel: 'Läs mer på Facebook ↗',
    external: true
  }
];
