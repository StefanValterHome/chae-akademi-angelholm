/**
 * Graderingsdata för Chae Taekwondo Ängelholm – Akademi
 * Källa GUP (9,5 Gup – 1 Gup): Graderingshäfte v4.02 (2026)
 * Källa DAN (1–3 Dan): Graderas på klubben av Huvudinstruktör Stefan (4 Dan och uppåt av Master Ali)
 *
 * Tips för att lägga till videor senare:
 * Lägg bara till objekt i `videos`-listan för valfri grad, t.ex.:
 *   videos: [
 *     { title: "Taegeuk Il Jang – Genomgång", youtubeId: "dQw4w9WgXcQ", category: "Poomsae" }
 *   ]
 */

export const GRADES = [
  {
    id: '9-5-gup',
    order: 1,
    code: '9,5 Gup',
    shortCode: '9,5 GUP',
    name: 'Vitt bälte med gult streck',
    subtitle: 'Första graderingen (< 12 år)',
    level: 'Nybörjarnivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#f8fafc', border: '#cbd5e1', stripes: ['#facc15'], stripeCount: 1 },
    examQuestions: 10,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Sah bang hyang',
        sv: 'Fyra riktningar',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Ap seogi', sv: 'Framåtställning, kort ställning' },
        { ko: 'Ap kobi seogi', sv: 'Lång framåtställning, främre benet böjt, bakre sträckt' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Arae makki', sv: 'Låg blockering' },
        { ko: 'Momtong makki', sv: 'Mitten blockering' },
        { ko: 'Olgul makki', sv: 'Hög blockering' }
      ],
      'Slag (Jireugi)': [
        { ko: 'Arae jireugi', sv: 'Lågt slag' },
        { ko: 'Momtong jireugi', sv: 'Mitten slag' },
        { ko: 'Olgul jireugi', sv: 'Högt slag' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Nareyo chagi', sv: 'Neråtspark' },
        { ko: 'Ap chagi', sv: 'Framåtspark' }
      ]
    },
    glossary: [
      { ko: 'Hana', sv: 'Ett' },
      { ko: 'Dul', sv: 'Två' },
      { ko: 'Set', sv: 'Tre' },
      { ko: 'Net', sv: 'Fyra' },
      { ko: 'Da sot', sv: 'Fem' },
      { ko: 'Yo sot', sv: 'Sex' },
      { ko: 'Il kob', sv: 'Sju' },
      { ko: 'Yo dol', sv: 'Åtta' },
      { ko: 'A hop', sv: 'Nio' },
      { ko: 'Yol', sv: 'Tio' },
      { ko: 'Chunbi', sv: 'Redo' },
      { ko: 'Kyung ne', sv: 'Buga' },
      { ko: 'Chareyot', sv: 'Givakt' },
      { ko: 'Shi jak', sv: 'Börja' },
      { ko: 'Kaleyo', sv: 'Bryt' },
      { ko: 'Chio', sv: 'Vila' },
      { ko: 'Poomsae', sv: 'Mönster' },
      { ko: 'Kam sam i da', sv: 'Tack för idag' },
      { ko: 'Muruel masyeo', sv: 'Drick vatten' }
    ],
    requirements: {
      physical: ['Armhävningar – 10 st', 'Sit-ups – 10 st', 'Upphopp – 10 st'],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ]
    },
    rainbowBelt: true,
    videos: [
      {
        title: 'Sah bang hyang – Fyra riktningar (9,5 Gup)',
        src: 'assets/videos/sah-bang-hyang-9-5-gup.mp4',
        category: 'Poomsae',
        label: 'Klubbens video'
      }
    ]
  },

  {
    id: '9-gup',
    order: 2,
    code: '9 Gup',
    shortCode: '9 GUP',
    name: 'Gult bälte',
    subtitle: 'Första steget (12+ år börjar direkt här)',
    level: 'Nybörjarnivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#facc15', border: '#ca8a04', stripes: [], stripeCount: 0 },
    examQuestions: 15,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Sah bang hyang (med spark)',
        sv: 'Fyra riktningar, med spark',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Ap seogi', sv: 'Framåtställning, kort ställning' },
        { ko: 'Ap kobi seogi', sv: 'Lång framåtställning, främre benet böjt, bakre sträckt' },
        { ko: 'Chuchum seogi', sv: 'Ridande axelbred ställning' },
        { ko: 'Kyorugi seogi', sv: 'Kampställning' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Arae makki', sv: 'Låg blockering' },
        { ko: 'Momtong makki', sv: 'Mitten blockering' },
        { ko: 'Olgul makki', sv: 'Hög blockering' }
      ],
      'Slag (Jireugi)': [
        { ko: 'Arae jireugi', sv: 'Lågt slag från höften' },
        { ko: 'Momtong jireugi', sv: 'Mitten slag från höften' },
        { ko: 'Olgul jireugi', sv: 'Högt slag från höften' },
        { ko: 'Han-, dul-, se-bon jireugi', sv: '1-, 2-, 3-slag från höften' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Ap chagi', sv: 'Framåtspark' },
        { ko: 'Nareyo chagi', sv: 'Neråtspark' },
        { ko: 'Pitchagi', sv: 'Sned spark' }
      ]
    },
    glossary: [
      { ko: 'Sah bang hyang', sv: 'Fyra riktningar' },
      { ko: 'Sabumnim', sv: '4:e – 6:e Dan (Mästare/Instruktör)' },
      { ko: 'Kyosanim', sv: '1:a – 3:e Dan (Instruktör)' },
      { ko: 'Dobok', sv: 'Dräkt' },
      { ko: 'Kesok', sv: 'Fortsätt' },
      { ko: 'Keuman', sv: 'Stanna' },
      { ko: 'Dwi uro dora', sv: 'Vänd 180 grader' },
      { ko: 'Bal bakwah', sv: 'Byt fot' },
      { ko: 'Yop', sv: 'Sido / sida' },
      { ko: 'Hong', sv: 'Röd' },
      { ko: 'Chung', sv: 'Blå' },
      { ko: 'Ho gu', sv: 'Väst' },
      { ko: 'Tti', sv: 'Bälte' }
    ],
    requirements: {
      physical: ['Armhävningar – 15 st', 'Sit-ups – 15 st', 'Upphopp – 15 st'],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      kyorugi: ['Gå på minst ett fightpass per termin (Blåa strecket)']
    },
    rainbowBelt: true,
    videos: [
      {
        title: 'Sah bang hyang – Fyra riktningar med spark (9 Gup)',
        src: 'assets/videos/sah-bang-hyang-9-gup.mp4',
        category: 'Poomsae',
        label: 'Klubbens video'
      }
    ]
  },

  {
    id: '8-gup',
    order: 3,
    code: '8 Gup',
    shortCode: '8 GUP',
    name: 'Grönt bälte',
    subtitle: 'Taegeuk Il jang & grundsparkar',
    level: 'Nybörjarnivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#16a34a', border: '#15803d', stripes: [], stripeCount: 0 },
    examQuestions: 20,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Il jang',
        sv: 'Första kapitlet',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Moa seogi', sv: 'Fötterna ihop' },
        { ko: 'Naranhi seogi', sv: 'Fötterna parallellt / axelbred ställning' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Yop makki', sv: 'Sidoblockering' }
      ],
      'Slag (Jireugi)': [
        { ko: 'Yop jireugi', sv: 'Sidoslag' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Dollyo chagi', sv: 'Rundspark' },
        { ko: 'Balbutyeo chagi', sv: 'Slidande / skippande spark' },
        { ko: 'Yop chagi', sv: 'Sidospark' },
        { ko: 'Dwi chagi', sv: 'Bakåtspark' },
        { ko: 'Miruh chagi', sv: 'Knuffande spark' }
      ]
    },
    glossary: [
      { ko: 'Il', sv: 'Första' },
      { ko: 'Dojang', sv: 'Träningshall' },
      { ko: 'Jumeok', sv: 'Knytnäve' },
      { ko: 'Sonnal', sv: 'Handkanter' },
      { ko: 'Han sonnal', sv: 'En handkant' },
      { ko: 'Ap chook', sv: 'Främre trampdynan' },
      { ko: 'Dwi chook', sv: 'Undersida av hälen' },
      { ko: 'Baldeung', sv: 'Vrist (ovansida av foten)' },
      { ko: 'Pal', sv: 'Arm' },
      { ko: 'Bal', sv: 'Fot' },
      { ko: 'KTA', sv: 'Korean Taekwondo Association' },
      { ko: 'ETU', sv: 'European Taekwondo Union' },
      { ko: 'WT', sv: 'World Taekwondo' },
      { ko: 'Nareyo', sv: 'Nedåt' },
      { ko: 'Kyorugi', sv: 'Kamp' },
      { ko: 'Twio', sv: 'Hoppande' },
      { ko: 'Mondora', sv: 'Snurrande' },
      { ko: 'Jireugi', sv: 'Slag från höften med knytnäven' }
    ],
    requirements: {
      physical: ['Armhävningar – 20 st', 'Sit-ups – 20 st', 'Upphopp – 20 st'],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      kyorugi: ['Gå på minst ett fightpass per termin (Blåa strecket)']
    },
    rainbowBelt: true,
    videos: [
      { title: 'Taegeuk Il jang (1) – Poomsae på svenska', youtubeId: 'Hy0GLHGJCeM', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 1JANG – Kukkiwon (Officiell)', youtubeId: 'WhkjRruCBTo', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '7-gup',
    order: 4,
    code: '7 Gup',
    shortCode: '7 GUP',
    name: 'Grönt bälte med blått streck',
    subtitle: 'Taegeuk Ee jang & hoppande/snurrande sparkar',
    level: 'Nybörjarnivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#16a34a', border: '#15803d', stripes: ['#1d4ed8'], stripeCount: 1 },
    examQuestions: 25,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Ee jang',
        sv: 'Andra kapitlet',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Pyeonhi seogi', sv: 'Avslappnad ställning, axelbred, V-formad' },
        { ko: 'Dujumeok hoori chunbi seogi', sv: 'Knytnävarna vid höften, redo-ställning' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Hecho makki', sv: 'Dubbel blockering' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Twio ap chagi', sv: 'Hoppande framåtspark' },
        { ko: 'Mondora dollyo chagi', sv: 'Snurrande rundspark' },
        { ko: 'Ap hooria chagi / Bandae dollyo chagi', sv: 'Framåt krokspark' }
      ]
    },
    glossary: [
      { ko: 'Ee', sv: 'Andra' },
      { ko: 'Bandae', sv: 'Samma (ben som arm vid slag) / Omvänd (vid spark)' },
      { ko: 'Baro', sv: 'Motsatt (ben som arm vid slag)' },
      { ko: 'An', sv: 'Inåt' },
      { ko: 'Bakkat', sv: 'Utåt' },
      { ko: 'Ollyo', sv: 'Uppåt' },
      { ko: 'Naeryo', sv: 'Neråt' },
      { ko: 'Poom / Kibon Donja', sv: 'Grundteknik / grundtekniker' },
      { ko: 'Taegeuk', sv: 'Tae – Stor, Geuk – Evighet' },
      { ko: 'STF', sv: 'Svenska Taekwondo Förbundet' },
      { ko: 'GTF', sv: 'Global Taekwondo Federation' },
      { ko: 'ITF', sv: 'International Taekwondo Federation' }
    ],
    requirements: {
      physical: ['Armhävningar – 20 st', 'Sit-ups – 20 st', 'Upphopp – 20 st', 'Kullerbytta framåt'],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      kyorugi: ['Gå på minst ett fightpass per termin (Blåa strecket)']
    },
    rainbowBelt: true,
    videos: [
      { title: 'Taegeuk Ee jang (2) – Poomsae på svenska', youtubeId: 'AaiYfdbVL9c', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 2JANG – Kukkiwon (Officiell)', youtubeId: 'tGlrUplKHh8', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '6-gup',
    order: 5,
    code: '6 Gup',
    shortCode: '6 GUP',
    name: 'Blått bälte',
    subtitle: 'Taegeuk Sam jang & kroppsdelar på koreanska',
    level: 'Nybörjarnivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#1d4ed8', border: '#1e3a8a', stripes: [], stripeCount: 0 },
    examQuestions: 30,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Sam jang',
        sv: 'Tredje kapitlet',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Antzong seogi', sv: 'Axelbred, tårna inåt, lätt böjda ben' },
        { ko: 'Antzong chuchum seogi', sv: 'Ridande ställning med tårna inåt' },
        { ko: 'Dwi kobi seogi', sv: 'Bakåtställning / bakre benet böjt' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Han sonnal momtong bakkat makki', sv: 'En handkant mitten utåt blockering' }
      ],
      'Svingslag (Chigi)': [
        { ko: 'Han sonnal mok chigi', sv: 'Handkantsslag mot halsen' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Twio dollyo chagi', sv: 'Hoppande rundspark' },
        { ko: 'Twio yop chagi', sv: 'Hoppande sidospark' }
      ]
    },
    glossary: [
      { ko: 'Sam', sv: 'Tredje' },
      { ko: 'Myung Chi', sv: 'Solar plexus' },
      { ko: 'Mori', sv: 'Huvud' },
      { ko: 'Mok', sv: 'Hals' },
      { ko: 'Tok', sv: 'Haka' },
      { ko: 'Bal nal', sv: 'Fotkant' },
      { ko: 'Deung', sv: 'Baksida' },
      { ko: 'Sonnal deung', sv: 'Baksida knivhand' },
      { ko: 'Deung jumeok', sv: 'Baksida knytnäve' },
      { ko: 'Palkup', sv: 'Armbåge' },
      { ko: 'Son keut', sv: 'Fingertoppar' },
      { ko: 'In jun', sv: 'Under näsan' },
      { ko: 'Noon', sv: 'Öga' },
      { ko: 'Ko', sv: 'Näsa' }
    ],
    requirements: {
      physical: [
        'Armhävningar – 25 st',
        'Sit-ups – 25 st',
        'Upphopp – 25 st',
        'Kullerbytta framåt',
        'Bra smidighet vid splitt och spagat'
      ],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      kyorugi: ['Gå på minst tre fightpass per termin (Blåa strecket)']
    },
    rainbowBelt: true,
    videos: [
      { title: 'Taegeuk Sam jang (3) – Poomsae på svenska', youtubeId: 'yheGrfQOgNk', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 3JANG – Kukkiwon (Officiell)', youtubeId: 'ksSqKt0UkWo', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '5-gup',
    order: 6,
    code: '5 Gup',
    shortCode: '5 GUP',
    name: 'Blått bälte med rött streck',
    subtitle: 'Taegeuk Sah jang & förberedelse mot rött bälte',
    level: 'Nybörjarnivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#1d4ed8', border: '#1e3a8a', stripes: ['#dc2626'], stripeCount: 1 },
    examQuestions: 35,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Sah jang',
        sv: 'Fjärde kapitlet',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Blockeringar (Makki)': [
        { ko: 'Batangson nullo makki', sv: 'Handflata pressa ner blockering' },
        { ko: 'Han sonnal olgul makki', sv: 'En handkant, hög blockering' }
      ],
      'Svingslag (Chigi)': [
        { ko: 'Jebipoom sonnal mok chigi', sv: 'Vridande kombinerat slag mot halsen' }
      ],
      'Stöt (Tzirugi)': [
        { ko: 'Pyonson keut sewo tzirugi', sv: 'Platt hand fingertoppar vertikal stöt' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Twio dwi chagi', sv: 'Hoppande bakåtspark' },
        { ko: 'Twio ap hooria chagi', sv: 'Hoppande framåt krokspark' }
      ]
    },
    glossary: [
      { ko: 'Sah', sv: 'Fjärde' },
      { ko: 'Batangson', sv: 'Handflatan (nedre delen närmast handleden)' },
      { ko: 'Jebipoom', sv: 'Vridande / kombinerat' },
      { ko: 'Twio nomeo', sv: 'Hoppande (över, framåt)' },
      { ko: 'Pyojeok', sv: 'Måltavla (mot handflatan)' },
      { ko: 'Ap chaolligi', sv: 'Framåt stretchspark' },
      { ko: 'Yop chaolligi', sv: 'Sidostretchspark' },
      { ko: 'Ahnjoe', sv: 'Sitt' },
      { ko: 'Elosoh', sv: 'Stå' },
      { ko: 'Cha wo hjang wo', sv: 'Ställ upp mot varandra' },
      { ko: 'Gaseum', sv: 'Bröstkorg' },
      { ko: 'Kang-i', sv: 'Skenben' }
    ],
    requirements: {
      physical: [
        'Armhävningar – 30 st',
        'Sit-ups – 30 st',
        'Upphopp – 30 st',
        'Kullerbytta framåt',
        'Bra smidighet vid splitt och spagat'
      ],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      kyorugi: ['Gå på minst tre fightpass per termin (Blåa strecket)']
    },
    rainbowBelt: true,
    videos: [
      { title: 'Taegeuk Sah jang (4) – Poomsae på svenska', youtubeId: 'HWkGANJNW1A', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 4JANG – Kukkiwon (Officiell)', youtubeId: 'Lt917gacJho', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '4-gup',
    order: 7,
    code: '4 Gup',
    shortCode: '4 GUP',
    name: 'Rött bälte',
    subtitle: 'Taegeuk Oh jang · Steget in i avancerad nivå',
    level: 'Avancerad nivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#dc2626', border: '#991b1b', stripes: [], stripeCount: 0 },
    examQuestions: 40,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Oh jang',
        sv: 'Femte kapitlet',
        note: 'Svarta strecket på regnbågsbältet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Kimat seogi', sv: 'Bredare ridande ställning' },
        { ko: 'Koa seogi', sv: 'Korsade ben-ställning' },
        { ko: 'Wen seogi', sv: 'Vänster ställning' },
        { ko: 'Oren seogi', sv: 'Höger ställning' },
        { ko: 'Mo chuchum seogi', sv: 'Snett fram ridande' },
        { ko: 'Ap chuchum seogi', sv: 'Framåt ridande ställning' }
      ],
      'Slag (Jireugi / Chigi)': [
        { ko: 'Dollyo jireugi', sv: 'Rundslag (krokslag)' },
        { ko: 'Ap jireugi', sv: 'Framåtslag' },
        { ko: 'Palkup dollyo chigi', sv: 'Armbåge svingslag' },
        { ko: 'Deung jumeok ap chigi', sv: 'Baksida knytnäve framåt svingslag' },
        { ko: 'Palkup pyojeok chigi', sv: 'Måltavla svingslag – armbågsteknik mot handflata' },
        { ko: 'Mejumeok nareyo chigi', sv: 'Undersida knytnäve neråt svingslag' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Bittureo chagi', sv: 'Vridande spark' },
        { ko: 'Mondora hooria chagi', sv: 'Bakåt snurrande krokspark' }
      ]
    },
    glossary: [
      { ko: 'Oh', sv: 'Femte' },
      { ko: 'Nang shim', sv: 'Skrev' },
      { ko: 'Balmok', sv: 'Fotled / ankel' },
      { ko: 'Bam jumeok', sv: 'Knytnäve med ett finger framskjutet' },
      { ko: 'Bittureo', sv: 'Vridande' },
      { ko: 'Sonmok', sv: 'Handled' },
      { ko: 'Palmok', sv: 'Underarm' },
      { ko: 'Hosinsul', sv: 'Självförsvar' },
      { ko: 'Kyokpah', sv: 'Krossteknik' }
    ],
    requirements: {
      physical: [
        'Armhävningar – 30 st',
        'Sit-ups – 30 st',
        'Upphopp – 30 st',
        'Kullerbytta framåt och bakåt',
        'Mycket bra smidighet vid splitt och spagat'
      ],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      kyorugi: ['Gå på minst fem fightpass per termin (Blåa strecket)']
    },
    rainbowBelt: true,
    videos: [
      { title: 'Taegeuk Oh jang (5) – Poomsae på svenska', youtubeId: 'MbCEfBDvnek', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 5JANG – Kukkiwon (Officiell)', youtubeId: 'VdqNEAHWCBM', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '3-gup',
    order: 8,
    code: '3 Gup',
    shortCode: '3 GUP',
    name: 'Rött bälte med ett svart streck',
    subtitle: 'Taegeuk Yok jang · Aspirant mot svart bälte',
    level: 'Avancerad nivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#dc2626', border: '#991b1b', stripes: ['#0f172a'], stripeCount: 1 },
    examQuestions: 45,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Yok jang',
        sv: 'Sjätte kapitlet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Ohja seogi', sv: 'T-ställning' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Han sonnal olgul bittuero makki', sv: 'En handkant hög blockering, vriden' },
        { ko: 'Batangson momtong makki', sv: 'Handflata mittenblockering' }
      ],
      'Slag (Jireugi)': [
        { ko: 'Chi jireugi', sv: 'Knytnävsslag uppåt (uppercut)' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Japko chagi', sv: 'Greppande / fasthållande spark' },
        { ko: 'Twio bittuero chagi', sv: 'Hoppande vriden spark' }
      ]
    },
    glossary: [
      { ko: 'Yok', sv: 'Sjätte' },
      { ko: 'Morup', sv: 'Knä' },
      { ko: 'Kawi', sv: 'Sax' },
      { ko: 'Otgoreo', sv: 'Kryss' },
      { ko: 'Jeochyo', sv: 'Handflata uppåt' },
      { ko: 'Chigi', sv: 'Svingslag' },
      { ko: 'Bojumeok', sv: 'Dold knytnäve' }
    ],
    requirements: {
      physical: [
        'Armhävningar – 40 st',
        'Sit-ups – 40 st',
        'Upphopp – 30 st',
        'Kullerbytta framåt och bakåt',
        'Mycket bra smidighet vid splitt och spagat'
      ],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      competition: [
        'Minst en tävling i Kyorugi och Poomsae under terminen',
        'Fungera som assisterande instruktör (tilldelas av instruktörerna)'
      ]
    },
    rainbowBelt: false,
    videos: [
      { title: 'Taegeuk Yok jang (6) – Poomsae på svenska', youtubeId: 'TeDGPo2ZkeE', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 6JANG – Kukkiwon (Officiell)', youtubeId: 'jcBwWo4wN7c', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '2-gup',
    order: 9,
    code: '2 Gup',
    shortCode: '2 GUP',
    name: 'Rött bälte med två svarta streck',
    subtitle: 'Taegeuk Chil jang · Nära svartbältesnivå',
    level: 'Avancerad nivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#dc2626', border: '#991b1b', stripes: ['#0f172a', '#0f172a'], stripeCount: 2 },
    examQuestions: 55,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Chil jang',
        sv: 'Sjunde kapitlet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Kyotdari seogi', sv: 'Assisterande ställning' },
        { ko: 'Bom seogi', sv: 'Tigerställning' },
        { ko: 'Bojumeok chunbi seogi', sv: 'Dold knytnäve redo-ställning' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Otgoreo makki', sv: 'Kryssblockering' },
        { ko: 'Kawi makki', sv: 'Saxblockering' },
        { ko: 'Sonnal arae makki', sv: 'Låg handkantsblockering' },
        { ko: 'Batangson kudero makki', sv: 'Handflata hjälpande blockering' }
      ],
      'Slag (Jireugi)': [
        { ko: 'Jeocho jireugi', sv: 'Knytnävsslag handflatan upp' },
        { ko: 'Dujumeok jeocho jireugi', sv: 'Dubbelt knytnävsslag med handflatan upp' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Dangseong chagi', sv: 'Växlande spark' },
        { ko: 'Twio nomeo dwi hooria chagi', sv: 'Hoppande framåt snurrande bakåt krokspark' },
        { ko: 'Morup dollyo chagi', sv: 'Knä rundspark' },
        { ko: 'Pyojeok chagi', sv: 'Spark mot handflata' }
      ]
    },
    glossary: [
      { ko: 'Chil', sv: 'Sjunde' },
      { ko: 'Kongkyok chunbi', sv: 'Redo att attackera' },
      { ko: 'Bangwo chunbi', sv: 'Redo att försvara' }
    ],
    requirements: {
      physical: [
        'Armhävningar – 45 st',
        'Sit-ups – 45 st',
        'Upphopp – 35 st',
        'Kullerbytta framåt och bakåt',
        'Mycket bra smidighet vid splitt och spagat'
      ],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      competition: [
        'Minst en tävling i Kyorugi och Poomsae under terminen',
        'Fungera som assisterande instruktör'
      ]
    },
    rainbowBelt: false,
    videos: [
      { title: 'Taegeuk Chil jang (7) – Poomsae på svenska', youtubeId: 'ZOdbzj87vuA', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 7JANG – Kukkiwon (Officiell)', youtubeId: '6FUM1p6qqhQ', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '1-gup',
    order: 10,
    code: '1 Gup',
    shortCode: '1 GUP',
    name: 'Rött bälte med tre svarta streck',
    subtitle: 'Taegeuk Pal jang · Sista GUP-steget före svart bälte',
    level: 'Avancerad nivå',
    source: 'Graderingshäfte v4.02 (2026)',
    belt: { base: '#dc2626', border: '#991b1b', stripes: ['#0f172a', '#0f172a', '#0f172a'], stripeCount: 3 },
    examQuestions: 70,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Taegeuk Pal jang',
        sv: 'Åttonde kapitlet'
      }
    ],
    techniques: {
      'Ställningar (Seogi)': [
        { ko: 'Hakdari seogi', sv: 'Tranställning' },
        { ko: 'Ogeum seogi', sv: 'Omvänd tranställning' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Anpalmok momtong bakkat makki', sv: 'Underarm inåt mitten utåt blockering' },
        { ko: 'Anpalmok momtong hecho makki', sv: 'Dubbel underarms inåt mitten utåt blockering' },
        { ko: 'Mureup kukki', sv: 'Blockering mot knä' },
        { ko: 'Kodureo makki', sv: 'Hjälpande mitten utåt blockering' },
        { ko: 'Wesanteul makki', sv: 'Låg och hög vidöppen blockering' },
        { ko: 'Arae kodureo makki', sv: 'Låg hjälpande blockering' }
      ],
      'Slag (Jireugi)': [
        { ko: 'Han sonnal bakkat chigi', sv: 'Handkantsstöt inifrån utåt' },
        { ko: 'Dangkyo teok jireugi', sv: 'Greppande slag mot haka' },
        { ko: 'Pyonsonkeut arae jeochotzireugi', sv: 'Långfingertoppsstöt handflata uppåt' },
        { ko: 'Khaljaebi', sv: 'Öppen handstöt mot hals' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Kawi chagi', sv: 'Saxspark, splitt-/spagatspark' },
        { ko: 'Kodeup chagi', sv: 'Repeterande spark' }
      ]
    },
    glossary: [
      { ko: 'Pal', sv: 'Åttonde' },
      { ko: 'Ku', sv: 'Nionde' },
      { ko: 'Sipp', sv: 'Tionde' },
      { ko: 'Ye-ui', sv: 'Artighet' },
      { ko: 'Yom-chi', sv: 'Integritet' },
      { ko: 'In-nae', sv: 'Beslutsamhet' },
      { ko: 'Jahjeh', sv: 'Självkontroll' },
      { ko: 'Baekjool', sv: 'Okuvlig själ och anda' }
    ],
    requirements: {
      physical: [
        'Armhävningar – 50 st',
        'Sit-ups – 50 st',
        'Upphopp – 40 st',
        'Kullerbytta framåt och bakåt',
        'Mycket bra smidighet vid splitt och spagat'
      ],
      breaking: [
        'Slå sönder en planka med en spark tillhörande kraven för bältesgraden',
        'Slå sönder en planka med ett slag tillhörande kraven för bältesgraden'
      ],
      competition: [
        'Minst en tävling i Kyorugi och Poomsae under terminen',
        'Fungera som assisterande instruktör'
      ]
    },
    rainbowBelt: false,
    videos: [
      { title: 'Taegeuk Pal jang (8) – Poomsae på svenska', youtubeId: 'VK6eIp1r06I', category: 'Poomsae', label: 'Svensk genomgång' },
      { title: 'TAEGEUK 8JANG – Kukkiwon (Officiell)', youtubeId: 'Gr_Je2ZkgkI', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '1-dan',
    order: 11,
    code: '1:a Dan',
    shortCode: '1 DAN',
    name: 'Svart bälte – 1:a Dan',
    subtitle: 'Poomsae Koryo & skrivuppgifter · Graderas på klubben av Huvudinstruktör Stefan',
    level: 'Svart bälte (1–3 Dan · Klubben)',
    source: 'Chae Taekwondo (1–3 Dan: Huvudinstruktör Stefan · 4 Dan+: Master Ali)',
    belt: { base: '#0f172a', border: '#020617', stripes: ['#eab308'], stripeCount: 1 },
    examQuestions: 30,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Poomsae Koryo',
        sv: 'Koryo (1:a Dan-mönster)',
        note: 'Inkluderar skriftlig förklaring av vad Koryo innebär i Taekwondos filosofi'
      }
    ],
    techniques: {
      'Okategoriserat (Bunlyudoeji anh-eun)': [
        { ko: 'Tongmilgi jumbi seogi', sv: 'Färdigställning med "knivhänder" framför huvudet' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Hansonnal arae makki', sv: 'Låg enhands knivblockering' },
        { ko: 'Anpalmok momtong hecho makki', sv: 'Dubbel utåtgående blockering med insidan av underarmarna' },
        { ko: 'Batangson nullo makki', sv: 'Nedåtgående blockering med nederdelen av handflatan' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Twio bandae dollyo chagi', sv: 'Hoppande bandae dollyo chagi' }
      ],
      'Slag (Jireugi / Chigi)': [
        { ko: 'Agwison mok chigi / Khaljaebi', sv: '"Strypgreppsslag" mot halsen' },
        { ko: 'Sonnal bakkat chigi', sv: 'Utåtgående knivhandsslag' },
        { ko: 'Mureopkokki', sv: '"Knäknäckaren"' },
        { ko: 'Jumeok pyojeok jireugi', sv: 'Rakt slag i handflata' },
        { ko: 'Pyonsonkeut arae jecho tzireugi', sv: 'Fingertoppsstöt mot skrev' },
        { ko: 'Palkup yop chigi', sv: 'Armbågsstöt åt sidan' },
        { ko: 'Mejumeok arae pyojeok chigi', sv: 'Lågt "hammarslag" i egen handflata' }
      ]
    },
    glossary: [
      { ko: 'Sip', sv: 'Tionde' },
      { ko: 'Ilon', sv: 'Teori' },
      { ko: 'Bunlyudoeji anh-eun', sv: 'Okategoriserat' }
    ],
    requirements: {
      writing: [
        'Lämna in en skriftlig redovisning över bältesfärgerna Vitt – Svart',
        'Lämna in en skriftlig planering för en gradering för graderna 9–5 Gup',
        'Lämna in en skriftlig planering för en träning med fokus på grundtekniker',
        'Skriftligt förklara vad Koryo innebär i Taekwondons filosofi (information finns i Taekwondo Textbook)'
      ],
      selfDefense: ['10 stycken självförsvar (Hosinsul) varav minst 4 skall innehålla nedtagning och/eller fasthållning'],
      kyorugi: ['Antal ronder och längd bestäms av examinatorn'],
      breaking: ['En hand- och en fotteknik i betong – eleven bestämmer själv vilken teknik'],
      theoryNote: ['Gradering för 1–3 Dan görs på klubben av Huvudinstruktör Stefan. Gradering för 4 Dan och uppåt görs av Master Ali.']
    },
    rainbowBelt: false,
    videos: [
      { title: 'Koryo – Kukkiwon (Officiell)', youtubeId: 'mGa60JDtWmg', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '2-dan',
    order: 12,
    code: '2:a Dan',
    shortCode: '2 DAN',
    name: 'Svart bälte – 2:a Dan',
    subtitle: 'Poomsae Keumgang & 25–30 frågor · Graderas på klubben av Huvudinstruktör Stefan',
    level: 'Svart bälte (1–3 Dan · Klubben)',
    source: 'Chae Taekwondo (1–3 Dan: Huvudinstruktör Stefan · 4 Dan+: Master Ali)',
    belt: { base: '#0f172a', border: '#020617', stripes: ['#eab308', '#eab308'], stripeCount: 2 },
    examQuestions: 30,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Poomsae Keumgang',
        sv: 'Keumgang (Diamant / Berget Keumgang)',
        note: 'Samt Poomsae 5–8 efter eget val, och Poomsae 1–9 som väljs av examinatorn'
      }
    ],
    techniques: {
      'Blockeringar & Handtekniker (Makki)': [
        { ko: 'Santeul makki', sv: 'En hand gör olgul an makki, den andra olgul bakkat makki' },
        { ko: 'Batangsong teokchigi', sv: 'Handlovsstöt mot hakan' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Momtorra twio naerochagi', sv: 'Hoppande snurrande yx-spark' },
        { ko: '360° twio Dwitchagi', sv: 'Hoppande bakåtspark 360° (man träffar med främre benet)' }
      ]
    },
    glossary: [
      { ko: 'Sipil', sv: 'Elfte' },
      { ko: 'Ban Chayoo Daeryon', sv: 'Fri sparring (WT-regler utan fullkontakt mot huvudet)' }
    ],
    requirements: {
      writing: [
        'Lämna in en skriftlig planering för en gradering för graderna 4–1 Gup',
        'Lämna in en skriftlig planering för en träning med fokus på sparktekniker för graderna 4–1 Gup',
        'Skriv maximalt en A4-sida med din bakgrund och din utveckling inom Taekwondo (lämnas in senast två dagar före gradering)',
        'Skriftligt förklara vad Keumgang innebär i Taekwondons filosofi (information finns i Taekwondo Textbook)'
      ],
      selfDefense: [
        '1½ minut självförsvarstekniker mot käpp eller batong efter eget val och med eget val av motståndare som angripare (planering lämnas in före påbörjad gradering)'
      ],
      kyorugi: [
        'Ban Chayoo Daeryon – fri sparring: 1½ minut enligt gällande tävlingsregler (WT) utan fullkontakt mot huvudet',
        '> 40 år: utan kontakt på huvud och utan fullkontakt på kroppen'
      ],
      breaking: [
        'I ett hopp före landning krossa 2 föremål efter eget val',
        '> 40 år kan välja att utföra 2 separata hopptekniker'
      ],
      theoryNote: [
        'Teoretiskt prov: Samtliga namn, benämningar, tekniker och ställningar som används i Poomsae 1–10 (25–30 frågor).',
        'Gradering för 1–3 Dan görs på klubben av Huvudinstruktör Stefan. Gradering för 4 Dan och uppåt görs av Master Ali.'
      ]
    },
    rainbowBelt: false,
    videos: [
      { title: 'Keumgang – Kukkiwon (Officiell)', youtubeId: 'CRGVSOmaQaY', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  },

  {
    id: '3-dan',
    order: 13,
    code: '3:e Dan',
    shortCode: '3 DAN',
    name: 'Svart bälte – 3:e Dan',
    subtitle: 'Poomsae Taebaek & avancerad kross · Graderas på klubben av Huvudinstruktör Stefan',
    level: 'Svart bälte (1–3 Dan · Klubben)',
    source: 'Chae Taekwondo (1–3 Dan: Huvudinstruktör Stefan · 4 Dan+: Master Ali)',
    belt: { base: '#0f172a', border: '#020617', stripes: ['#eab308', '#eab308', '#eab308'], stripeCount: 3 },
    examQuestions: 30,
    passPercent: 70,
    poomsae: [
      {
        ko: 'Poomsae Taebaek',
        sv: 'Taebaek (Det ljusa berget)',
        note: 'Inkluderar skriftlig förklaring av vad Taebaek innebär i Taekwondos filosofi'
      }
    ],
    techniques: {
      'Okategoriserat (Bunlyudoeji anh-eun)': [
        { ko: 'Sonnal opeojapki', sv: 'Gripa tag' },
        { ko: 'Japhin sonmokppaegi', sv: 'Losstagning vid fasthållning runt handled' },
        { ko: 'Jageun doltzeogi', sv: 'Litet "gångjärn"' }
      ],
      'Blockeringar (Makki)': [
        { ko: 'Sonnal arae hecho makki', sv: 'Dubbel låg knivhandsblockering' },
        { ko: 'Keumgang momtong makki', sv: 'En arm gör anpalmok momtong bakkat makki, den andra gör en olgul makki' }
      ],
      'Sparkar (Chagi)': [
        { ko: 'Momtong dolleyo chagi + twio bandae dolleyo chagi', sv: 'Momtong dollyo chagi direkt följd av twio bandae dollyo chagi utan fotisättning' }
      ]
    },
    glossary: [
      { ko: 'Sibi', sv: 'Tolfte' }
    ],
    requirements: {
      writing: [
        'Lämna in en skriftlig planering för en gradering för graderna 5–1 Gup',
        'Lämna in en skriftlig planering för en träning med fokus på grundtekniker och självförsvar (slag/spark/fasthållning/kniv/batong/käpp) för graderna 4 Gup – 2 Dan',
        'Skriv minst två A4-sidor med din bakgrund och utveckling inom Taekwondo tillsammans med dina mål och vad du vill uppnå (lämnas in senast två dagar före gradering)',
        'Skriftligt förklara vad Taebaek innebär i Taekwondons filosofi (information finns i Taekwondo Textbook)'
      ],
      selfDefense: [
        '20 st. självförsvar (Hosinsul) som innehåller försvar mot slag, spark, kniv, batong/käpp, nedtagning och fasthållning'
      ],
      kyorugi: ['Bestäms av examinatorn'],
      breaking: [
        'Krossa 3 föremål med 3 olika sparkar i 3 olika riktningar och höjder utan fotisättning. Fotens träffyta måste skifta mellan teknikerna.',
        'Krossa 3 föremål med handtekniker i 3 olika riktningar och höjder. Handens träffyta måste skifta mellan teknikerna.'
      ],
      theoryNote: ['Gradering för 1–3 Dan görs på klubben av Huvudinstruktör Stefan. Gradering för 4 Dan och uppåt görs av Master Ali.']
    },
    rainbowBelt: false,
    videos: [
      { title: 'Taebaek – Kukkiwon (Officiell)', youtubeId: 'Q4dYdFRbE4U', category: 'Poomsae', label: 'Kukkiwon (Officiell)' }
    ]
  }
];

/**
 * Returnerar alla övningsbara frågor (glosor + tekniker + poomsae) för en viss grad.
 * Om `cumulative = true` inkluderas även tidigare grader upp till denna nivå.
 */

/**
 * Högre Dan-mönster (4:e – 9:e Dan · Graderas av Master Ali)
 * Officiella Kukkiwon-genomgångar
 */
export const HIGHER_DAN_POOMSAE = [
  {
    code: '4:e Dan',
    ko: 'Pyeongwon',
    sv: 'Slätten (ursprung, fred och styrka)',
    youtubeId: 'RB-7mBtvtZw',
    title: 'Pyeongwon – Kukkiwon (Officiell)'
  },
  {
    code: '5:e Dan',
    ko: 'Sipjin',
    sv: 'Tio symboler för långt liv och ständig utveckling',
    youtubeId: 'hOZB0IESJ38',
    title: 'Sipjin – Kukkiwon (Officiell)'
  },
  {
    code: '6:e Dan',
    ko: 'Jitae',
    sv: 'Jorden – människan som står stadigt och strävar uppåt',
    youtubeId: 'nur2WsN7dQw',
    title: 'Jitae – Kukkiwon (Officiell)'
  },
  {
    code: '7:e Dan',
    ko: 'Chonkwon',
    sv: 'Himlens storhet och kraft',
    youtubeId: 'FBxCzK5c4bE',
    title: 'Chonkwon – Kukkiwon (Officiell)'
  },
  {
    code: '8:e Dan',
    ko: 'Hansu',
    sv: 'Vatten – följsamhet, uthållighet och livskraft',
    youtubeId: 'lRp1JE7f-a8',
    title: 'Hansu – Kukkiwon (Officiell)'
  },
  {
    code: '9:e Dan',
    ko: 'Ilyeo',
    sv: 'Enhet mellan kropp och sinne',
    youtubeId: 'jWClKVOrqJ8',
    title: 'Ilyeo – Kukkiwon (Officiell)'
  }
];

/**
 * Fullständig gradlista för användarprofiler & registrering (10 Gup – 9:e Dan)
 */
export const PROFILE_GRADES = [
  { id: '10-gup', code: '10 Gup', name: 'Vitt bälte' },
  ...GRADES.map((g) => ({ id: g.id, code: g.code, name: g.name })),
  ...HIGHER_DAN_POOMSAE.map((d) => ({
    id: d.code.toLowerCase().replace(/[^0-9]+/g, '') + '-dan',
    code: d.code,
    name: `Svart bälte – ${d.code}`
  }))
];

export function getItemsForGrade(gradeId, { cumulative = false, category = 'all' } = {}) {
  const target = GRADES.find((g) => g.id === gradeId);
  if (!target) return [];

  const sourceGrades = cumulative
    ? GRADES.filter((g) => g.order <= target.order)
    : [target];

  const seen = new Set();
  const items = [];

  for (const g of sourceGrades) {
    if (category === 'all' || category === 'glossary') {
      for (const item of g.glossary || []) {
        const key = `${item.ko.toLowerCase()}|${item.sv.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({
            ko: item.ko,
            sv: item.sv,
            category: 'Glosor',
            gradeId: g.id,
            gradeCode: g.code,
            isCurrentGrade: g.id === gradeId
          });
        }
      }
    }

    if (category === 'all' || category === 'techniques') {
      for (const [techCat, list] of Object.entries(g.techniques || {})) {
        for (const item of list) {
          const key = `${item.ko.toLowerCase()}|${item.sv.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            items.push({
              ko: item.ko,
              sv: item.sv,
              category: techCat,
              gradeId: g.id,
              gradeCode: g.code,
              isCurrentGrade: g.id === gradeId
            });
          }
        }
      }
    }

    if (category === 'all' || category === 'poomsae') {
      for (const p of g.poomsae || []) {
        const key = `poomsae|${p.ko.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({
            ko: p.ko,
            sv: p.sv,
            category: 'Poomsae',
            gradeId: g.id,
            gradeCode: g.code,
            isCurrentGrade: g.id === gradeId
          });
        }
      }
    }
  }

  return items;
}
