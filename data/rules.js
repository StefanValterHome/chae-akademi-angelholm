/**
 * Tävlingsregler (World Taekwondo – Kyorugi & Poomsae),
 * Kukkiwon teknikreferenser & utökad extern frågebank (65+ frågor)
 *
 * Källor:
 * - World Taekwondo Competition Rules & Interpretations (worldtaekwondo.org)
 * - Kukkiwon Composition of Taekwondo (kukkiwon.or.kr)
 */

export const WT_OFFICIAL_URL = 'https://www.worldtaekwondo.org/main';
export const KUKKIWON_BOARD_URL =
  'https://www.kukkiwon.or.kr/eng/board/list?boardManagementNo=56&menuLevel=3&menuNo=73';

export const KYORUGI_RULES = [
  {
    id: 'kyorugi-scoring',
    title: 'Poängsystem (Giltiga poäng)',
    source: 'Tävlingsregler · Kyorugi (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Poäng ges för rena, tillräckligt kraftfulla tekniker mot godkända träffytor (bålskydd och huvud).',
    points: [
      '1 poäng – Giltigt rakt knytnävsslag mot bålskyddet (Hogu).',
      '2 poäng – Giltig rak eller rund spark mot bålskyddet.',
      '3 poäng – Giltig spark mot huvudet.',
      '4 poäng – Giltig roterande (snurrande) spark mot bålskyddet (t.ex. Dwi chagi).',
      '6 poäng – Giltig roterande (snurrande) spark mot huvudet (2026: dubbel grundpoäng, höjt från 5 poäng).',
      '+1 poäng – Tilldelas motståndaren för varje Gam-jeom (varning). (+2 poäng vid passivitets-Gam-jeom under rondens sista 10 sekunder enligt 2026 års regeländring.)'
    ]
  },
  {
    id: 'kyorugi-rounds',
    title: 'Matchformat – Bäst av 3 ronder',
    source: 'Tävlingsregler · Kyorugi (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Varje rond avgörs separat och poängen nollställs inför nästa rond. Först till två vunna ronder vinner matchen.',
    points: [
      'Normal rondtid: 2 minuter med 1 minuts vila (kan vara kortare för barn, kadetter och juniorer).',
      'Poängskillnad (Point Gap – 2026): En rond avslutas direkt om en tävlande leder med 15 poäng (höjt från tidigare 12 poäng).',
      '5 Gam-jeom i samma rond innebär omedelbar rondförlust.',
      'Lika poäng i en rond avgörs genom Superiority: 1) flest poäng från roterande tekniker, 2) flest poäng från högre värderade tekniker (huvud → bål → slag), 3) flest poäng från Gam-jeom, 4) flest registrerade träffar på PSS, 5) domarbeslut (Woo-se-girok).',
      'Tillägg – Nya regler som kan användas vid oavgjord rond (WT nov 2026): 1) flest poäng från roterande/snurrande sparkar, 2) den tävlande som gjorde första poängen via PSS (exklusive poäng från Gam-jeom), 3) flest registrerade träffar (non-scoring hits) på PSS (om inga PSS-poäng gjorts), 4) den som registrerade första träffen på PSS, 5) domarbeslut (Superiority / Woo-se-girok).'
    ]
  },
  {
    id: 'kyorugi-gamjeom',
    title: 'Förbjudna handlingar (Gam-jeom)',
    source: 'Tävlingsregler · Kyorugi (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'WT använder en enda bestraffningsnivå: Gam-jeom. Varje Gam-jeom ger motståndaren poäng.',
    points: [
      'Kliva utanför tävlingsmattans gränslinje (2026: skärpt bedömning – Gam-jeom ges när någon del av foten korsar linjen).',
      'Falla omkull på mattan.',
      'Undvika kamp, vända ryggen till eller fördröja matchen (ger +2 poäng till motståndaren under sista 10 sekunderna av ronden).',
      'Greppa, hålla fast eller knuffa motståndaren på otillåtet sätt.',
      'Lyfta benet för att blockera/stänga av motståndarens spark, eller sparka under bältet.',
      'Slå mot motståndarens huvud med handen, attackera efter domarens "Kal-ryeo" (bryt) eller attackera en liggande motståndare.'
    ]
  },
  {
    id: 'kyorugi-commands',
    title: 'Domarkommandon i Kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Centraldomaren styr matchen med standardiserade koreanska kommandon.',
    points: [
      'Charyeot (Givakt) & Kyeong-nye (Buga) – Hälsning före match och (återinfört 2026) innan segraren utropas.',
      'Joon-bi (Redo) & Shi-jak (Börja) – Startar ronden. Ingen attack får ske före Shi-jak.',
      'Kal-ryeo (Bryt) – Avbryter kampen direkt. Attack efter Kal-ryeo ger Gam-jeom.',
      'Kye-sok (Fortsätt) – Återupptar matchen.',
      'Shi-gan (Tid) – Stoppar matchklockan vid t.ex. skada eller utrustningsjustering.',
      'Geu-man (Stanna/Slut) – Avslutar ronden. Chung Seung (Blå vinner) / Hong Seung (Röd vinner).'
    ]
  },
  {
    id: 'kyorugi-gear',
    title: 'Utrustning, PSS, IVR & Grönt kort (Technical Card)',
    source: 'Tävlingsregler · Kyorugi (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Elektroniskt poängsystem (PSS), uppdaterade 2026-regler för Video Replay (IVR) och det nya gröna tekniska kortet.',
    points: [
      'Obligatorisk utrustning: WT-godkänd Dobok, elektronisk väst (Hogu) i blått (Chung) eller rött (Hong), hjälm, tandskydd (endast vitt eller genomskinligt/transparent), suspensoar, handskar, underarms- och benskydd samt sensorsockor.',
      'Tandställning (räls): Tävlande med tandställning måste använda ett specialanpassat, vitt eller genomskinligt tandskydd för tandställning som skyddar både över- och underkäken (om tandställning finns i båda) enligt tandläkares rekommendation. Ett skriftligt intyg från tandläkare som bekräftar att tandskyddet är säkert att tävla med måste kunna visas upp vid utrustningskontrollen – annars tillåts inte start.',
      'PSS registrerar träffar mot bål och huvud när krafttröskeln uppnås; hörndomare/teknisk domare validerar slag och snurrbonus.',
      'Instant Video Replay (IVR – 2026): Coachen kan INTE längre begära IVR för t.ex. en oregistrerad huvudspark. Endast huvuddomaren kan begära IVR för en hård huvudspark som inte registrerades (efter räkning). Coachens vanliga kvotkort gäller i stället bl.a. tekniska poäng (snurrbonus), slagidentifiering och utvalda Gam-jeom-fall.',
      'Grönt kort (Technical Card – gäller inte på alla tävlingar): Infört för att begära granskning av tekniska fel såsom tidsfel, spökpoäng (phantom points), fel på poängtavlan eller PSS-test när som helst. På tävlingar med WT:s senaste 2026-protokoll använder huvuddomaren sitt eget gröna kort vid begäran; avslås begäran utdelas Gam-jeom för misconduct.'
    ]
  }
];

export const KYORUGI_WEIGHT_CLASSES = [
  {
    id: 'senior-world',
    title: 'Senior – 8 viktklasser (VM / SM / mästerskap)',
    age: '17+ år (WT) · 16+ år nationellt (STU)',
    badge: 'WT Artikel 5.1.1',
    men: ['-54 kg', '-58 kg', '-63 kg', '-68 kg', '-74 kg', '-80 kg', '-87 kg', '+87 kg'],
    women: ['-46 kg', '-49 kg', '-53 kg', '-57 kg', '-62 kg', '-67 kg', '-73 kg', '+73 kg']
  },
  {
    id: 'senior-olympic',
    title: 'Senior – Olympiska viktklasser (4 klasser)',
    age: 'OS (bl.a. Paris 2024 & Los Angeles 2028) samt Grand Prix / Grand Slam',
    badge: 'WT Artikel 5.2',
    men: ['-58 kg', '-68 kg', '-80 kg', '+80 kg'],
    women: ['-49 kg', '-57 kg', '-67 kg', '+67 kg']
  },
  {
    id: 'senior-6class-2032',
    title: 'Senior – 6 viktklasser (Test inför OS 2032)',
    age: 'Testas främst inför OS 2032 (Brisbane), men förekommer ibland på tävlingar redan nu',
    badge: 'Test · OS 2032 (WT Art. 5.1.2)',
    highlight: true,
    men: ['-54 kg', '-60 kg', '-67 kg', '-74 kg', '-82 kg', '+82 kg'],
    women: ['-46 kg', '-51 kg', '-57 kg', '-63 kg', '-70 kg', '+70 kg']
  },
  {
    id: 'junior',
    title: 'Junior – 10 viktklasser',
    age: '15–17 år (WT) · 14–17 år nationellt (STU)',
    badge: 'WT Artikel 5.3',
    men: ['-45 kg', '-48 kg', '-51 kg', '-55 kg', '-59 kg', '-63 kg', '-68 kg', '-73 kg', '-78 kg', '+78 kg'],
    women: ['-42 kg', '-44 kg', '-46 kg', '-49 kg', '-52 kg', '-55 kg', '-59 kg', '-63 kg', '-68 kg', '+68 kg']
  },
  {
    id: 'youth-olympic',
    title: 'Ungdoms-OS (Youth Olympic Games) – 5 viktklasser',
    age: 'Junior / Youth Olympic Games',
    badge: 'WT Artikel 5.4',
    men: ['-48 kg', '-55 kg', '-63 kg', '-73 kg', '+73 kg'],
    women: ['-44 kg', '-49 kg', '-55 kg', '-63 kg', '+63 kg']
  },
  {
    id: 'cadet',
    title: 'Kadett – 10 viktklasser',
    age: '12–14 år (året man fyller 12–14)',
    badge: 'WT Artikel 5.5',
    note: 'På vissa internationella WT-mästerskap används även längdklasser med min- och maxvikt (WT Artikel 5.5.1).',
    men: ['-33 kg', '-37 kg', '-41 kg', '-45 kg', '-49 kg', '-53 kg', '-57 kg', '-61 kg', '-65 kg', '+65 kg'],
    women: ['-29 kg', '-33 kg', '-37 kg', '-41 kg', '-44 kg', '-47 kg', '-51 kg', '-55 kg', '-59 kg', '+59 kg']
  },
  {
    id: 'minior',
    title: 'Minior – Nationella viktklasser (Sverige / STU)',
    age: '7–11 år (året man fyller 7–11)',
    badge: 'STU · Nationellt',
    note: 'Pojkar och flickor använder samma viktgränser. Vissa nationella tävlingar kan justera enstaka gränser i mellanskiktet (t.ex. -38 / -42 / -46 kg) – kontrollera alltid tävlingens inbjudan.',
    sharedLabel: 'Pojke / Flicka',
    shared: ['-26 kg', '-28 kg', '-30 kg', '-32 kg', '-34 kg', '-37 kg', '-40 kg', '-43 kg', '-46 kg', '-50 kg', '-54 kg', '-57 kg', '+57 kg']
  },
  {
    id: 'masters',
    title: 'Masters – 4 viktklasser',
    age: '30+ år (nationella & Open-tävlingar)',
    badge: 'Nationellt / Open',
    men: ['-58 kg', '-68 kg', '-80 kg', '+80 kg'],
    women: ['-49 kg', '-57 kg', '-67 kg', '+67 kg']
  }
];

export const POOMSAE_RULES = [
  {
    id: 'poomsae-scoring',
    title: 'Poängsystem – Recognized Poomsae (10,0 p)',
    source: 'Tävlingsregler · Poomsae (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Varje mönster bedöms av en domarpanel på en skala upp till 10,0 poäng fördelat på Noggrannhet och Presentation.',
    points: [
      'Noggrannhet (Accuracy): max 4,0 poäng. Alla startar på 4,0 och får avdrag vid tekniska fel.',
      'Presentation: max 6,0 poäng. Bedömer helhetsintryck, kraft, tempo och energi.',
      'Domarpanel (5 eller 7 domare): Högsta och lägsta totalpoängen stryks; snittet av övriga domare ger slutresultatet.'
    ]
  },
  {
    id: 'poomsae-accuracy',
    title: 'Noggrannhet (4,0 p) – Avdrag -0,1 och -0,3',
    source: 'Tävlingsregler · Poomsae (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Domarna skiljer på mindre tekniska avvikelser och grövre fel under framförandet.',
    points: [
      'Mindre fel (-0,1 poäng): Liten avvikelse i en annars korrekt teknik – t.ex. ställning något för kort/lång, handposition aningen fel, spark i lite låg höjd eller lätt ostadig balans.',
      'Grövre fel (-0,3 poäng): Tydligt felaktig teknik eller ställning, överhoppad eller tillagd rörelse, paus som bryter flödet, eller blick i fel riktning.',
      'Tidsgräns: Recognized Poomsae ska genomföras inom 90 sekunder. Överskriden tid ger -0,3 i avdrag.',
      'Om en tävlande tappar bort sig helt och inte återupptar inom tidsgränsen kan poängen kraftigt reduceras eller mönstret avbrytas.'
    ]
  },
  {
    id: 'poomsae-presentation',
    title: 'Presentation (6,0 p) – Tre delkriterier',
    source: 'Tävlingsregler · Poomsae (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Presentation utgör 60 % av totalpoängen och delas in i tre lika stora delar (2,0 p vardera).',
    points: [
      'Hastighet och kraft (Speed & Power – max 2,0 p): Explosiv acceleration, tydlig kraftsamling (snärt) i slutläget och kroppsvikt bakom teknikerna.',
      'Rytm och tempo (Rhythm & Tempo – max 2,0 p): Rätt kontrast mellan snabba sekvenser och långsamma spänningsrörelser, samt mjuk övergång mellan rörelser.',
      'Uttryck av energi (Expression of Energy – max 2,0 p): Hållning, blick, närvaro, självsäkerhet, andning och distinkt Kihap.'
    ]
  },
  {
    id: 'poomsae-format',
    title: 'Tävlingsformat – Cut-off & Tie-break',
    source: 'Tävlingsregler · Poomsae (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Beroende på antal deltagare i klassen avgörs tävlingen i Cut-off eller direktutslagning (Single Elimination).',
    points: [
      '20 eller fler deltagare: Kval (Preliminary) → topp 50 % går till semifinal.',
      '9–19 deltagare: Start i semifinal → topp 8 går till final.',
      '8 eller färre deltagare: Direkt final.',
      'Lika poäng (Tie-break): 1) Den med högst Presentation-poäng vinner, 2) därefter totalpoäng inklusive strukna domare, 3) vid fortsatt lika körs ett nytt utslags-poomsae.'
    ]
  },
  {
    id: 'poomsae-freestyle',
    title: 'Freestyle Poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    sourceUrl: WT_OFFICIAL_URL,
    summary: 'Egen koreografi till musik (90–100 sekunder) med obligatoriska akrobatiska sparkar och Taekwondo-grunder.',
    points: [
      'Teknisk del (6,0 p): Hoppande sidospark, flera sparkar i samma hopp, 360°+ snurrande spark, sparkkombinationer och akrobatisk spark + tydliga grundställningar.',
      'Presentation (4,0 p): Kreativitet, harmoni med musiken, uttryck och koreografi.',
      '2026-krav: Obligatoriska grundställningar måste hållas tydligt (minst 1 sekund) – utebliven ställning ger -0,3 avdrag. I par/lag krävs hög synkronisering.'
    ]
  }
];

/**
 * Kukkiwons officiella teknikkategorier (Composition of Taekwondo)
 * med ord-för-ord-betydelse och referenslänk
 */
const kukkiwonReadUrl = (boardNo) =>
  `https://www.kukkiwon.or.kr/eng/board/read?boardManagementNo=56&boardNo=${boardNo}&page=1&searchCategory=&searchType=&searchWord=&menuLevel=3&menuNo=73`;

export const KUKKIWON_TECHNIQUES = [
  {
    id: 'kukkiwon-makgi',
    ko: 'Makgi (막기)',
    sv: 'Blockeringar',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1365),
    description:
      'Blockeringar utförs med underarm, knivhand (Sonnal), handflata (Batangson) eller baksidan av handen. Den andra handen dras tillbaka till höften eller skyddar hakan för motrotation och balans.',
    examples: ['Arae makgi (låg blockering)', 'Momtong makgi (mittenblockering)', 'Olgul makgi (hög blockering)', 'An / Bakkat makgi (inåt / utåt)']
  },
  {
    id: 'kukkiwon-jireugi',
    ko: 'Jireugi (지르기)',
    sv: 'Raka slag / stötar med knytnäve',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1366),
    description:
      'Slag med knuten näve i rak, cirkulär eller vertikal bana med kraft från höftrotation och markfrånskjut. Träffyta är de två främsta knogarna.',
    examples: ['Baro jireugi (motsatt arm/ben)', 'Bandae jireugi (samma arm/ben)', 'Dollyo jireugi (krokslag)', 'Chi / Ollyo jireugi (uppercut)']
  },
  {
    id: 'kukkiwon-chigi',
    ko: 'Chigi (치기)',
    sv: 'Svingslag (handkant, armbåge, knä, hammarslag)',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1367),
    description:
      'Snärtande slag med hammarslag (Mejumeok), knivhand (Sonnal), handflata (Batangson), båghand (Agwison), armbåge (Palkup) eller knä (Mureup) utan förberedande överdrivna rörelser.',
    examples: ['Sonnal mok chigi (knivhand mot hals)', 'Palkup pyojeok chigi (armbåge mot handflata)', 'Mejumeok naeryo chigi (hammarslag nedåt)']
  },
  {
    id: 'kukkiwon-chagi',
    ko: 'Chagi (차기)',
    sv: 'Sparktekniker',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1368),
    description:
      'Sparkar med främre trampdynan (Ap chook), vristen (Baldeung), fotkanten (Bal nal), hälen (Dwi chook) eller skenbenet. Höften och stödfotens rotation ger kraft och balans.',
    examples: ['Ap chagi (framåtspark)', 'Dollyo chagi (rundspark)', 'Yop chagi (sidospark)', 'Dwi chagi (bakåtspark)', 'Bittureo chagi (vridande spark)']
  },
  {
    id: 'kukkiwon-ppaegi',
    ko: 'Ppaegi (빼기)',
    sv: 'Losstagning vid grepp',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1369),
    description:
      'Tekniker för att frigöra t.ex. en fasthållen handled genom att kombinera steg (Ditgi), höftrotation och motståndarens egen obalans samtidigt som fri hand skyddar ansiktet.',
    examples: ['Naeryo ppaegi (nedåt)', 'Ollyo ppaegi (uppåt)', 'Teureo ppaegi (vridande)', 'Japhin sonmok ppaegi (handledslosstagning, 3 Dan)']
  },
  {
    id: 'kukkiwon-kkeokgi',
    ko: 'Kkeokgi (꺾기)',
    sv: 'Ledlås',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1370),
    description:
      'Kontroll- och fasthållningstekniker med hävstång, tryck eller vridning nära motståndarens led (handled, armbåge, fingrar) i kombination med steg och balansbrytning.',
    examples: ['Biteureo kkeokgi (vridlås)', 'Nulleo kkeokgi (trycklås)', 'Songarak kkeokgi (fingerlås)']
  },
  {
    id: 'kukkiwon-pihagi',
    ko: 'Pihagi (피하기)',
    sv: 'Undanmanöver / duckning',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1371),
    description:
      'Försvar utan fysisk kollision genom snabb kroppsförflyttning, vridning, duckning eller bakåtlutning med blicken på motståndaren och hakan skyddad.',
    examples: ['Teureo pihagi (rullande undanmanöver)', 'Sugyeo pihagi (duckning)', 'Jeotyeo pihagi (bakåtlutning)']
  },
  {
    id: 'kukkiwon-neomgigi',
    ko: 'Neomgigi (넘기기)',
    sv: 'Nedtagningar & kast',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1372),
    description:
      'Bryter motståndarens tyngdpunkt genom att armar och ben verkar i motsatta riktningar, med stark bål och låg egen tyngdpunkt.',
    examples: ['Georeo neomgigi (benfällning)', 'Deureo neomgigi (lyftkast)', 'Eopeo neomgigi (axel-/höftkast)']
  },
  {
    id: 'kukkiwon-nakbeop',
    ko: 'Nakbeop (낙법)',
    sv: 'Fallteknik',
    source: 'Kukkiwon Teknikreferens',
    sourceUrl: kukkiwonReadUrl(1373),
    description:
      'Skyddar kroppen och särskilt huvudet vid fall genom att dra hakan mot bröstet, sprida ut kraften med handflator/armar eller rulla kontrollerat.',
    examples: ['Jeonbang nakbeop (framåtfall)', 'Hubang nakbeop (bakåtfall)', 'Cheukbang nakbeop (sidofall)', 'Hoejeon gureugi (rullfall)']
  }
];

/**
 * Koreanska ordstammar för automatisk ord-för-ord-förklaring av tekniker
 */
export const KOREAN_ROOTS = [
  { key: 'ap', sv: 'framåt' },
  { key: 'dwi', sv: 'bakåt' },
  { key: 'yop', sv: 'sido' },
  { key: 'arae', sv: 'låg / nedre' },
  { key: 'momtong', sv: 'mitten (bål)' },
  { key: 'olgul', sv: 'hög (ansikte/huvud)' },
  { key: 'an', sv: 'inåt' },
  { key: 'bakkat', sv: 'utåt' },
  { key: 'twio', sv: 'hoppande' },
  { key: 'mondora', sv: 'snurrande' },
  { key: 'momtorra', sv: 'snurrande' },
  { key: 'dollyo', sv: 'rund / cirkulär' },
  { key: 'dolleyo', sv: 'rund / cirkulär' },
  { key: 'nareyo', sv: 'nedåt' },
  { key: 'naeryo', sv: 'nedåt' },
  { key: 'naero', sv: 'nedåt' },
  { key: 'ollyo', sv: 'uppåt' },
  { key: 'bittureo', sv: 'vridande' },
  { key: 'bittuero', sv: 'vridande' },
  { key: 'sonnal', sv: 'knivhand (handkant)' },
  { key: 'hansonnal', sv: 'en handkant' },
  { key: 'batangson', sv: 'handflata (nedre delen)' },
  { key: 'palkup', sv: 'armbåge' },
  { key: 'jumeok', sv: 'knytnäve' },
  { key: 'mejumeok', sv: 'hammarslag (undersida knytnäve)' },
  { key: 'deung', sv: 'baksida' },
  { key: 'hecho', sv: 'dubbel / delande' },
  { key: 'kodureo', sv: 'hjälpande / assisterad' },
  { key: 'kudero', sv: 'hjälpande / assisterad' },
  { key: 'otgoreo', sv: 'kryss' },
  { key: 'kawi', sv: 'sax' },
  { key: 'pyojeok', sv: 'måltavla (mot handflatan)' },
  { key: 'morup', sv: 'knä' },
  { key: 'mureup', sv: 'knä' },
  { key: 'mok', sv: 'hals' },
  { key: 'teok', sv: 'haka' },
  { key: 'seogi', sv: 'ställning' },
  { key: 'kobi', sv: 'böjd (lång/bakåt ställning)' },
  { key: 'chuchum', sv: 'ridande ställning' },
  { key: 'makki', sv: 'blockering' },
  { key: 'jireugi', sv: 'rakt slag' },
  { key: 'chigi', sv: 'svingslag / stöt' },
  { key: 'tzirugi', sv: 'stöt (fingertoppar)' },
  { key: 'tzireugi', sv: 'stöt (fingertoppar)' },
  { key: 'chagi', sv: 'spark' }
];

/**
 * Bygger en ord-för-ord-förklaring + matchande Kukkiwon-länk för valfri teknik.
 */
export function describeTechnique(ko = '') {
  const lower = ko.toLowerCase();
  const tokens = lower.split(/[\s\-/,+]+/).filter(Boolean);
  const parts = [];
  const used = new Set();

  for (const tok of tokens) {
    const match = KUKKIWON_ROOTS_MAP.get(tok);
    if (match && !used.has(tok)) {
      used.add(tok);
      parts.push(`${tok} = ${match}`);
    }
  }

  let kukkiwonCat = null;
  if (lower.includes('chagi')) kukkiwonCat = KUKKIWON_TECHNIQUES[3];
  else if (lower.includes('makki')) kukkiwonCat = KUKKIWON_TECHNIQUES[0];
  else if (lower.includes('jireugi')) kukkiwonCat = KUKKIWON_TECHNIQUES[1];
  else if (lower.includes('chigi') || lower.includes('tzir')) kukkiwonCat = KUKKIWON_TECHNIQUES[2];
  else if (lower.includes('ppaegi')) kukkiwonCat = KUKKIWON_TECHNIQUES[4];

  return {
    breakdown: parts.length >= 2 ? parts.join(' · ') : parts[0] || '',
    kukkiwonCat
  };
}

const KUKKIWON_ROOTS_MAP = new Map(KOREAN_ROOTS.map((r) => [r.key, r.sv]));

/**
 * Extern frågebank (65 frågor) för Avancerat Quiz, Avancerade Prov och Dan-prov
 * Kategorier: 'kyorugi' (24), 'poomsae' (21), 'kukkiwon' (20)
 */
export const EXTERNAL_QUIZ_BANK = [
  // ---------- KYORUGI (WT Tävlingsregler – 24 frågor) ----------
  {
    id: 'ext-k1',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många poäng ger ett giltigt knytnävsslag mot bålskyddet (Hogu) i WT Kyorugi?',
    answer: '1 poäng',
    options: ['1 poäng', '2 poäng', '3 poäng', '0 poäng (slag ger ej poäng)']
  },
  {
    id: 'ext-k2',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många poäng ger en giltig rak eller rund spark mot bålskyddet (Hogu)?',
    answer: '2 poäng',
    options: ['1 poäng', '2 poäng', '3 poäng', '4 poäng']
  },
  {
    id: 'ext-k3',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många poäng ger en giltig vanlig spark mot huvudet i WT Kyorugi?',
    answer: '3 poäng',
    options: ['2 poäng', '3 poäng', '4 poäng', '5 poäng']
  },
  {
    id: 'ext-k4',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många poäng ger en giltig roterande (snurrande) spark mot bålskyddet, t.ex. Dwi chagi?',
    answer: '4 poäng',
    options: ['2 poäng', '3 poäng', '4 poäng', '5 poäng']
  },
  {
    id: 'ext-k5',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många poäng ger en giltig roterande (snurrande) spark mot huvudet enligt WT:s 2026-regler?',
    answer: '6 poäng',
    options: ['3 poäng', '4 poäng', '5 poäng', '6 poäng']
  },
  {
    id: 'ext-k25',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Kan en coach begära Instant Video Replay (IVR) för en oregistrerad huvudspark enligt de uppdaterade WT-reglerna (2026)?',
    answer: 'Nej, endast huvuddomaren kan begära IVR för huvudspark (efter räkning)',
    options: [
      'Nej, endast huvuddomaren kan begära IVR för huvudspark (efter räkning)',
      'Ja, alltid med coachens vanliga kvotkort',
      'Ja, men bara under rondens sista 10 sekunder',
      'Ja, upp till tre gånger per rond'
    ]
  },
  {
    id: 'ext-k26',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad används det gröna kortet (Technical Card) till på de WT-tävlingar där det tillämpas?',
    answer: 'Tekniska ärenden som tidsfel, spökpoäng, fel på poängtavlan eller PSS-test',
    options: [
      'Tekniska ärenden som tidsfel, spökpoäng, fel på poängtavlan eller PSS-test',
      'Att överklaga en huvudspark som inte gav poäng',
      'Att begära extra vilopaus mellan ronderna',
      'Att byta utrustning mitt under pågående rond'
    ]
  },
  {
    id: 'ext-k6',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur avgörs en match i WT Kyorugi enligt gällande system?',
    answer: 'Bäst av 3 ronder (varje rond räknas separat)',
    options: [
      'Bäst av 3 ronder (varje rond räknas separat)',
      'Sammanlagd poäng över 3 ronder',
      'En enda 5-minutersrond',
      'Först till 20 totala poäng'
    ]
  },
  {
    id: 'ext-k7',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur stor poängskillnad (Point Gap) avslutar en rond i förtid enligt WT:s 2026-regler?',
    answer: '15 poäng',
    options: ['10 poäng', '12 poäng', '15 poäng', '20 poäng']
  },
  {
    id: 'ext-k8',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad händer om en tävlande får 5 Gam-jeom i samma rond?',
    answer: 'Tävlanden förlorar ronden omedelbart',
    options: [
      'Tävlanden förlorar ronden omedelbart',
      'Tävlanden diskvalificeras från hela tävlingen',
      'Ingenting särskilt förrän vid 10 Gam-jeom',
      'Ronden startas om från 0–0'
    ]
  },
  {
    id: 'ext-k9',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många poäng får motståndaren vid ett passivitets-Gam-jeom under rondens sista 10 sekunder (WT 2026)?',
    answer: '2 poäng',
    options: ['1 poäng', '2 poäng', '3 poäng', 'Ronden avslutas direkt']
  },
  {
    id: 'ext-k10',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad innebär domarkommandot "Kal-ryeo" i Kyorugi?',
    answer: 'Bryt! (Avbryt kampen omedelbart)',
    options: [
      'Bryt! (Avbryt kampen omedelbart)',
      'Fortsätt matchen!',
      'Stoppa klockan!',
      'Börja ronden!'
    ]
  },
  {
    id: 'ext-k11',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad innebär domarkommandot "Kye-sok"?',
    answer: 'Fortsätt!',
    options: ['Fortsätt!', 'Bryt!', 'Vila!', 'Slut på ronden!']
  },
  {
    id: 'ext-k12',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad innebär domarkommandot "Shi-gan"?',
    answer: 'Tid! (Stoppa matchklockan)',
    options: ['Tid! (Stoppa matchklockan)', 'Börja!', 'Varning!', 'Byt fot!']
  },
  {
    id: 'ext-k13',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad ropar domaren när blå tävlande vinner matchen?',
    answer: 'Chung Seung',
    options: ['Chung Seung', 'Hong Seung', 'Kal-ryeo Chung', 'Charyeot Chung']
  },
  {
    id: 'ext-k14',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad händer om en tävlande attackerar efter domarens "Kal-ryeo"?',
    answer: 'Gam-jeom (varning) och eventuella poäng ogiltigförklaras',
    options: [
      'Gam-jeom (varning) och eventuella poäng ogiltigförklaras',
      'Poängen räknas om sparken redan påbörjats',
      'Endast muntlig tillsägelse första gången',
      'Klockan spolas tillbaka 5 sekunder'
    ]
  },
  {
    id: 'ext-k15',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Är det tillåtet att slå mot motståndarens huvud med knytnäven i WT Kyorugi?',
    answer: 'Nej, slag mot huvudet är förbjudet och ger Gam-jeom',
    options: [
      'Nej, slag mot huvudet är förbjudet och ger Gam-jeom',
      'Ja, det ger 1 poäng',
      'Ja, men bara i seniorfinaler',
      'Ja, det ger 2 poäng'
    ]
  },
  {
    id: 'ext-k16',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad är första utslagsgrunden (Superiority) om en rond slutar lika i poäng?',
    answer: 'Flest poäng från roterande (snurrande) tekniker',
    options: [
      'Flest poäng från roterande (snurrande) tekniker',
      'Vem som gjorde matchens första poäng',
      'Lottdragning vid domarbordet',
      'Den lättaste tävlanden vinner'
    ]
  },
  {
    id: 'ext-k17',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur registreras poäng för knytnävsslag och roterande sparkbonus vid PSS-tävling?',
    answer: 'Av hörndomarna (medan PSS registrerar själva sparkträffen)',
    options: [
      'Av hörndomarna (medan PSS registrerar själva sparkträffen)',
      'Helt automatiskt av sensorer i handskarna',
      'Endast via video replay efter ronden',
      'Av tävlingsledaren i sekretariatet'
    ]
  },
  {
    id: 'ext-k18',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad betyder förkortningen PSS i tävlingssammanhang?',
    answer: 'Protector and Scoring System (elektroniskt skydds- och poängsystem)',
    options: [
      'Protector and Scoring System (elektroniskt skydds- och poängsystem)',
      'Poomsae Scoring Standard',
      'Personal Safety Shield',
      'Point Stop System'
    ]
  },
  {
    id: 'ext-k19',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vilken av följande handlingar ger INTE Gam-jeom i Kyorugi?',
    answer: 'En ren sidospark mot västen som inte når krafttröskeln',
    options: [
      'En ren sidospark mot västen som inte når krafttröskeln',
      'Att falla omkull på mattan',
      'Att sparka under bältet',
      'Att greppa och hålla fast motståndaren'
    ]
  },
  {
    id: 'ext-k20',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad står IVR för i WT Kyorugi?',
    answer: 'Instant Video Replay (coachens rätt att begära videogranskning)',
    options: [
      'Instant Video Replay (coachens rätt att begära videogranskning)',
      'International Victory Rule',
      'Internal Verification Round',
      'Impact Velocity Rating'
    ]
  },
  {
    id: 'ext-k21',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad gäller normalt för rondtid och vila i en senior-match i WT Kyorugi?',
    answer: '2 minuter per rond med 1 minuts vila emellan',
    options: [
      '2 minuter per rond med 1 minuts vila emellan',
      '3 minuter per rond med 30 sekunders vila',
      '1 minut per rond med 2 minuters vila',
      '5 minuter utan paus'
    ]
  },
  {
    id: 'ext-k22',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vilka färger bär de två tävlande på väst och hjälm i WT Kyorugi?',
    answer: 'Blå (Chung) och Röd (Hong)',
    options: [
      'Blå (Chung) och Röd (Hong)',
      'Vit och Svart',
      'Grön och Gul',
      'Blå och Vit'
    ]
  },
  {
    id: 'ext-k23',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad återinförde World Taekwondo 2026 precis innan segraren utropas?',
    answer: 'Kommandona Charyeot (givakt) och Kyeong-nye (buga)',
    options: [
      'Kommandona Charyeot (givakt) och Kyeong-nye (buga)',
      'En extra 30-sekunders förlängning',
      'Att coachen måste buga på mattan',
      'Handskakning före varje rond'
    ]
  },
  {
    id: 'ext-k24',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad händer om en tävlande lyfter benet enbart för att blockera/stänga av motståndarens spark i mer än tillåtet läge?',
    answer: 'Domaren kan utdela Gam-jeom',
    options: [
      'Domaren kan utdela Gam-jeom',
      'Tävlanden får 1 försvars-poäng',
      'Ronden pausas automatiskt',
      'Det är alltid helt tillåtet i WT-regler'
    ]
  },
  {
    id: 'ext-k27',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vad krävs enligt WT:s tävlingsregler om en tävlande i Kyorugi har tandställning?',
    answer: 'Specialanpassat vitt/genomskinligt tandskydd (täcker båda käkarna vid behov) samt skriftligt intyg från tandläkare',
    options: [
      'Specialanpassat vitt/genomskinligt tandskydd (täcker båda käkarna vid behov) samt skriftligt intyg från tandläkare',
      'Inget tandskydd behövs om man har tandställning',
      'Valfritt färgat standardtandskydd utan intyg',
      'Tävlande med tandställning får alltid tävla utan hjälm'
    ]
  },
  {
    id: 'ext-k28',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Enligt WT:s nya tilläggsregler (nov 2026) för oavgjord rond: vad avgör i andra hand om båda har lika många poäng från roterande/snurrande sparkar?',
    answer: 'Den tävlande som först gjorde poäng via PSS (exklusive poäng från Gam-jeom)',
    options: [
      'Den tävlande som först gjorde poäng via PSS (exklusive poäng från Gam-jeom)',
      'Den tävlande som fick flest poäng från Gam-jeom',
      'Den tävlande som gjorde sista poängen i ronden',
      'Lottdragning vid domarbordet'
    ]
  },
  {
    id: 'ext-k29',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Enligt WT:s nya tilläggsregler (nov 2026) för oavgjord rond: vad avgör om inga poäng registrerats via PSS?',
    answer: 'Flest registrerade icke-poänggivande träffar på PSS, och vid lika antal den som registrerade träff först',
    options: [
      'Flest registrerade icke-poänggivande träffar på PSS, och vid lika antal den som registrerade träff först',
      'Ronden spelas alltid om från början',
      'Båda tävlande tilldelas rondvinst',
      'Den som har lägst invägningsvikt vinner'
    ]
  },
  {
    id: 'ext-k30',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många ordinarie viktklasser per kön finns det på Senior-VM och SM i Kyorugi?',
    answer: '8 viktklasser vardera (Herr: -54 till +87 kg · Dam: -46 till +73 kg)',
    options: [
      '8 viktklasser vardera (Herr: -54 till +87 kg · Dam: -46 till +73 kg)',
      '4 viktklasser vardera',
      '10 viktklasser vardera',
      '12 viktklasser vardera'
    ]
  },
  {
    id: 'ext-k31',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många olympiska viktklasser per kön tävlar man i för Seniorer (bl.a. OS 2024 & LA 2028)?',
    answer: '4 viktklasser vardera (Herr: -58, -68, -80, +80 kg · Dam: -49, -57, -67, +67 kg)',
    options: [
      '4 viktklasser vardera (Herr: -58, -68, -80, +80 kg · Dam: -49, -57, -67, +67 kg)',
      '8 viktklasser vardera',
      '6 viktklasser vardera',
      '2 viktklasser vardera'
    ]
  },
  {
    id: 'ext-k32',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Vilken ny viktklassindelning för Seniorer testar World Taekwondo främst inför OS 2032 (som ibland testas redan nu)?',
    answer: '6 viktklasser per kön (Herr: -54 till +82 kg · Dam: -46 till +70 kg)',
    options: [
      '6 viktklasser per kön (Herr: -54 till +82 kg · Dam: -46 till +70 kg)',
      '3 viktklasser per kön (Lätt, Mellan, Tung)',
      '10 viktklasser per kön upp till +100 kg',
      'Inga viktklasser – endast längdklasser för Seniorer'
    ]
  },
  {
    id: 'ext-k33',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur många viktklasser per kön finns det i både Junior- och Kadettklasserna enligt WT?',
    answer: '10 viktklasser vardera',
    options: [
      '10 viktklasser vardera',
      '4 viktklasser vardera',
      '6 viktklasser vardera',
      '8 viktklasser vardera'
    ]
  },
  {
    id: 'ext-k34',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'En tävlande är anmäld i viktklassen -58 kg. Vilken högsta vikt godkänns vid invägning enligt WT Artikel 5?',
    answer: '58,0 kg (58,1 kg räknas som övervikt)',
    options: [
      '58,0 kg (58,1 kg räknas som övervikt)',
      '58,5 kg (halvt kilos marginal)',
      '58,9 kg (så länge heltalet är 58)',
      '57,9 kg (man får aldrig väga exakt 58,0 kg)'
    ]
  },
  {
    id: 'ext-k35',
    topic: 'kyorugi',
    source: 'Tävlingsregler · Kyorugi (WT)',
    prompt: 'Hur avgörs vilken åldersklass (Minior, Kadett, Junior, Senior) en tävlande tillhör?',
    answer: 'Efter den ålder man uppnår under kalenderåret (1 jan – 31 dec) då tävlingen hålls',
    options: [
      'Efter den ålder man uppnår under kalenderåret (1 jan – 31 dec) då tävlingen hålls',
      'Efter exakt ålder på själva tävlingsdagen',
      'Efter hur många år man tränat Taekwondo',
      'Efter vilken bältesgrad (Gup/Dan) man har'
    ]
  },

  // ---------- POOMSAE (WT Tävlingsregler – 21 frågor) ----------
  {
    id: 'ext-p1',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vad är maxpoängen för ett mönster i WT Recognized Poomsae?',
    answer: '10,0 poäng',
    options: ['10,0 poäng', '6,0 poäng', '100 poäng', '20,0 poäng']
  },
  {
    id: 'ext-p2',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur fördelas de 10,0 poängen i Recognized Poomsae?',
    answer: '4,0 poäng för Noggrannhet (Accuracy) och 6,0 poäng för Presentation',
    options: [
      '4,0 poäng för Noggrannhet (Accuracy) och 6,0 poäng för Presentation',
      '5,0 poäng för Noggrannhet och 5,0 poäng för Presentation',
      '6,0 poäng för Noggrannhet och 4,0 poäng för Presentation',
      '7,0 poäng för Teknik och 3,0 poäng för Fart'
    ]
  },
  {
    id: 'ext-p3',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur stort är avdraget för ett mindre tekniskt fel (Minor mistake) i Noggrannhet?',
    answer: '-0,1 poäng',
    options: ['-0,1 poäng', '-0,2 poäng', '-0,3 poäng', '-0,5 poäng']
  },
  {
    id: 'ext-p4',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur stort är avdraget för ett grövre fel (Major mistake), t.ex. fel teknik eller överhoppad rörelse?',
    answer: '-0,3 poäng',
    options: ['-0,1 poäng', '-0,3 poäng', '-0,5 poäng', '-1,0 poäng']
  },
  {
    id: 'ext-p5',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vilka tre delkriterier ingår i Presentation (6,0 poäng)?',
    answer: 'Hastighet & kraft, Rytm & tempo, samt Uttryck av energi',
    options: [
      'Hastighet & kraft, Rytm & tempo, samt Uttryck av energi',
      'Dräkt, Bälte och Bugning',
      'Sparkhöjd, Kihap och Längd på ställning',
      'Balans, Kross och Sparring'
    ]
  },
  {
    id: 'ext-p6',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vad är tidsgränsen för att genomföra ett Recognized Poomsae på tävling?',
    answer: '90 sekunder',
    options: ['60 sekunder', '90 sekunder', '120 sekunder', 'Ingen tidsgräns']
  },
  {
    id: 'ext-p7',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vilket avdrag ges om den tävlande överskrider 90-sekundersgränsen i Recognized Poomsae?',
    answer: '-0,3 poäng',
    options: ['-0,1 poäng', '-0,3 poäng', '-1,0 poäng', 'Omedelbar diskvalifikation']
  },
  {
    id: 'ext-p8',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur beräknas slutpoängen när en domarpanel består av 5 eller 7 domare?',
    answer: 'Högsta och lägsta poängen stryks och snittet av övriga räknas',
    options: [
      'Högsta och lägsta poängen stryks och snittet av övriga räknas',
      'Endast huvuddomarens poäng gäller',
      'Alla domares poäng summeras till en totalpoäng',
      'Bara högsta poängen räknas'
    ]
  },
  {
    id: 'ext-p9',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vad avgör först (Tie-break) om två tävlande får exakt samma slutpoäng i Poomsae?',
    answer: 'Den tävlande med högst Presentation-poäng vinner',
    options: [
      'Den tävlande med högst Presentation-poäng vinner',
      'Den tävlande med högst Noggrannhet-poäng vinner',
      'Den som gick mönstret snabbast vinner',
      'Båda får delad vinst utan utslagning'
    ]
  },
  {
    id: 'ext-p10',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur många deltagare går vidare från semifinal till final i Cut-off-systemet?',
    answer: 'Topp 8',
    options: ['Topp 4', 'Topp 6', 'Topp 8', 'Topp 16']
  },
  {
    id: 'ext-p11',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'När startar en Poomsae-klass direkt i final enligt Cut-off-systemet?',
    answer: 'När det är 8 eller färre deltagare',
    options: [
      'När det är 8 eller färre deltagare',
      'När det är 16 eller färre deltagare',
      'När det är färre än 4 deltagare',
      'Aldrig, det är alltid minst två omgångar'
    ]
  },
  {
    id: 'ext-p12',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vad är ett typiskt exempel på ett -0,1 avdrag (mindre fel) i Poomsae?',
    answer: 'En ställning som är något för kort/lång eller en handposition som är aningen fel',
    options: [
      'En ställning som är något för kort/lång eller en handposition som är aningen fel',
      'Att utföra helt fel blockering eller hoppa över en rörelse',
      'Att glömma bort resten av mönstret',
      'Att gå ut från tävlingsmattan'
    ]
  },
  {
    id: 'ext-p13',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vad är ett typiskt exempel på ett -0,3 avdrag (grövre fel) i Poomsae?',
    answer: 'Att göra fel teknik, fel ställning eller hoppa över en rörelse',
    options: [
      'Att göra fel teknik, fel ställning eller hoppa över en rörelse',
      'Att tårna pekar 5 grader fel',
      'Att bältet sitter lite snett',
      'Att bugningen är 40 grader istället för 45'
    ]
  },
  {
    id: 'ext-p14',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur lång ska en Freestyle Poomsae-uppvisning vara?',
    answer: '90–100 sekunder till musik',
    options: [
      '90–100 sekunder till musik',
      '30–45 sekunder utan musik',
      '2–3 minuter',
      'Exakt 60 sekunder'
    ]
  },
  {
    id: 'ext-p15',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur fördelas de 10,0 poängen i Freestyle Poomsae?',
    answer: '6,0 poäng Teknisk del och 4,0 poäng Presentation',
    options: [
      '6,0 poäng Teknisk del och 4,0 poäng Presentation',
      '4,0 poäng Teknisk del och 6,0 poäng Presentation',
      '5,0 poäng Musik och 5,0 poäng Sparkar',
      '8,0 poäng Akrobatik och 2,0 poäng Ställningar'
    ]
  },
  {
    id: 'ext-p16',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur länge måste obligatoriska grundställningar hållas i Freestyle Poomsae (WT 2026)?',
    answer: 'Minst 1 sekund tydligt igenkännbar',
    options: [
      'Minst 1 sekund tydligt igenkännbar',
      'Minst 5 sekunder',
      'Ingen minimitid alls',
      'Minst 3 sekunder'
    ]
  },
  {
    id: 'ext-p17',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur stor vikt av kroppen ska ligga på bakre benet i Dwi kobi seogi (bakåtställning) vid Poomsae-bedömning?',
    answer: 'Cirka 70 % bak och 30 % fram',
    options: [
      'Cirka 70 % bak och 30 % fram',
      '50 % bak och 50 % fram',
      '90 % fram och 10 % bak',
      '100 % på främre benet'
    ]
  },
  {
    id: 'ext-p18',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur ska bakre benet vara i Ap kobi seogi (lång framåtställning) vid Poomsae-bedömning?',
    answer: 'Helt sträckt, med bakre foten vinklad max ca 30 grader utåt',
    options: [
      'Helt sträckt, med bakre foten vinklad max ca 30 grader utåt',
      'Lätt böjt med hälen lyft från golvet',
      'Vinklat 90 grader utåt som ett L',
      'Korsat bakom främre foten'
    ]
  },
  {
    id: 'ext-p19',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur stor andel av deltagarna går vidare från kval (Preliminary) till semifinal i Cut-off när det är 20+ deltagare?',
    answer: 'Topp 50 %',
    options: ['Topp 25 %', 'Topp 50 %', 'Topp 8 totalt', 'Endast 1:an och 2:an']
  },
  {
    id: 'ext-p20',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Hur mycket väger vart och ett av de tre delkriterierna i Presentation (Speed & Power, Rhythm & Tempo, Expression of Energy)?',
    answer: '2,0 poäng vardera (totalt 6,0 poäng)',
    options: [
      '2,0 poäng vardera (totalt 6,0 poäng)',
      '1,0 poäng vardera (totalt 3,0 poäng)',
      '3,0 poäng vardera (totalt 9,0 poäng)',
      '4,0 / 1,0 / 1,0 poäng'
    ]
  },
  {
    id: 'ext-p21',
    topic: 'poomsae',
    source: 'Tävlingsregler · Poomsae (WT)',
    prompt: 'Vilken del av foten ska träffa vid Ap chagi (framåtspark) i korrekt Poomsae-utförande?',
    answer: 'Främre trampdynan (Ap chook) med tårna böjda bakåt',
    options: [
      'Främre trampdynan (Ap chook) med tårna böjda bakåt',
      'Vristen (Baldeung) med sträckta tår',
      'Undersidan av hälen (Dwi chook)',
      'Skenbenet'
    ]
  },

  // ---------- KUKKIWON TEKNIKER & TERMINOLOGI (20 frågor) ----------
  {
    id: 'ext-t1',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder Kukkiwons teknikkategori "Nakbeop" (낙법)?',
    answer: 'Fallteknik (skydda kroppen och huvudet vid fall)',
    options: [
      'Fallteknik (skydda kroppen och huvudet vid fall)',
      'Ledlås',
      'Hoppande sparkteknik',
      'Nedtagning'
    ]
  },
  {
    id: 'ext-t2',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder Kukkiwons teknikkategori "Neomgigi" (넘기기)?',
    answer: 'Nedtagningar och kast (bryta motståndarens tyngdpunkt)',
    options: [
      'Nedtagningar och kast (bryta motståndarens tyngdpunkt)',
      'Undanmanöver / duckning',
      'Blockering med handflata',
      'Fallteknik bakåt'
    ]
  },
  {
    id: 'ext-t3',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder Kukkiwons teknikkategori "Pihagi" (피하기)?',
    answer: 'Undanmanöver / duckning (försvar utan fysisk kollision)',
    options: [
      'Undanmanöver / duckning (försvar utan fysisk kollision)',
      'Losstagning ur grepp',
      'Krossteknik',
      'Ledlås på fingrar'
    ]
  },
  {
    id: 'ext-t4',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder Kukkiwons teknikkategori "Kkeokgi" (꺾기)?',
    answer: 'Ledlås (hävstång, tryck eller vridning mot led)',
    options: [
      'Ledlås (hävstång, tryck eller vridning mot led)',
      'Hoppande rundspark',
      'Rakt slag från höften',
      'Rullfall framåt'
    ]
  },
  {
    id: 'ext-t5',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder Kukkiwons teknikkategori "Ppaegi" (빼기)?',
    answer: 'Losstagning (frigöra t.ex. handled från grepp)',
    options: [
      'Losstagning (frigöra t.ex. handled från grepp)',
      'Fallteknik åt sidan',
      'Knäslag',
      'Hög blockering'
    ]
  },
  {
    id: 'ext-t6',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad är skillnaden mellan "Jireugi" och "Chigi" enligt Kukkiwons terminologi?',
    answer: 'Jireugi är raka/stötande slag med knytnäve; Chigi är svingslag med t.ex. handkant, armbåge eller hammarslag',
    options: [
      'Jireugi är raka/stötande slag med knytnäve; Chigi är svingslag med t.ex. handkant, armbåge eller hammarslag',
      'Jireugi är sparkar och Chigi är blockeringar',
      'Jireugi görs bara med vänster hand och Chigi med höger',
      'De betyder exakt samma sak'
    ]
  },
  {
    id: 'ext-t7',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad är det viktigaste att skydda vid Nakbeop (fallteknik) enligt Kukkiwon?',
    answer: 'Huvudet – genom att dra in hakan mot bröstet eller vrida nacken',
    options: [
      'Huvudet – genom att dra in hakan mot bröstet eller vrida nacken',
      'Att ta emot hela fallet på raka handleder',
      'Att hålla benen helt raka och stela',
      'Att blunda tills man landat'
    ]
  },
  {
    id: 'ext-t8',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Hur fungerar principen bakom Neomgigi (nedtagning) enligt Kukkiwon?',
    answer: 'Armar och ben verkar i motsatta riktningar för att bryta motståndarens tyngdpunkt',
    options: [
      'Armar och ben verkar i motsatta riktningar för att bryta motståndarens tyngdpunkt',
      'Man lyfter motståndaren rakt upp med raka ben',
      'Man slår motståndaren i ryggen innan man kastar',
      'Man backar alltid två steg först'
    ]
  },
  {
    id: 'ext-t9',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Var ska greppet placeras vid Kkeokgi (ledlås) för bästa kontroll enligt Kukkiwon?',
    answer: 'Nära motståndarens led (t.ex. handled eller armbåge)',
    options: [
      'Nära motståndarens led (t.ex. handled eller armbåge)',
      'Längst ut på kläderna',
      'Mitt på överarmen långt från leden',
      'Runt motståndarens midja'
    ]
  },
  {
    id: 'ext-t10',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder "Ditgi" som återkommer i Kukkiwons teknikbeskrivningar?',
    answer: 'Steg / fotarbete (att kliva samtidigt som tekniken utförs)',
    options: [
      'Steg / fotarbete (att kliva samtidigt som tekniken utförs)',
      'Hög spark',
      'Buga mot instruktören',
      'Andningsteknik'
    ]
  },
  {
    id: 'ext-t11',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad är skillnaden mellan "Baro jireugi" och "Bandae jireugi"?',
    answer: 'Baro = motsatt arm mot främre benet; Bandae = samma arm som främre benet',
    options: [
      'Baro = motsatt arm mot främre benet; Bandae = samma arm som främre benet',
      'Baro = högt slag; Bandae = lågt slag',
      'Baro = öppen hand; Bandae = knuten näve',
      'Baro = dubbelt slag; Bandae = enkelt slag'
    ]
  },
  {
    id: 'ext-t12',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vilken del av foten är träffyta vid en klassisk Yeop chagi (sidospark)?',
    answer: 'Fotkanten (Bal nal) eller hälen (Dwi chook)',
    options: [
      'Fotkanten (Bal nal) eller hälen (Dwi chook)',
      'Vristen (Baldeung)',
      'Tåspetsarna',
      'Skenbenet'
    ]
  },
  {
    id: 'ext-t13',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Hur mycket av kroppsvikten vilar på bakre benet i Bom seogi (tigerställning)?',
    answer: 'Cirka 90 % på bakre benet (främre hälen lyft)',
    options: [
      'Cirka 90 % på bakre benet (främre hälen lyft)',
      '50 % på varje ben',
      '70 % på främre benet',
      '100 % på främre benet'
    ]
  },
  {
    id: 'ext-t14',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Var slutar underarmen i en korrekt Olgul makki (hög blockering)?',
    answer: 'Cirka en knytnäve framför och ovanför pannan i ca 45° vinkel',
    options: [
      'Cirka en knytnäve framför och ovanför pannan i ca 45° vinkel',
      'Vila direkt mot hjässan',
      'Helt rakt utsträckt i axelhöjd',
      'Två knytnävar ovanför främre låret'
    ]
  },
  {
    id: 'ext-t15',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Var slutar knytnäven i en korrekt Arae makki (låg blockering)?',
    answer: 'Cirka två knytnävar ovanför främre låret med lätt böjd armbåge',
    options: [
      'Cirka två knytnävar ovanför främre låret med lätt böjd armbåge',
      'I axelhöjd framför bröstet',
      'Helt utsträckt bakom ryggen',
      'Framför pannan'
    ]
  },
  {
    id: 'ext-t16',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder ordet "Santeul" i Santeul makki (2:a Dan / Keumgang)?',
    answer: 'Berg (dubbel blockering som formar ett berg)',
    options: [
      'Berg (dubbel blockering som formar ett berg)',
      'Vattenfall',
      'Tiger',
      'Sax'
    ]
  },
  {
    id: 'ext-t17',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad symboliserar Poomsae Koryo (1:a Dan)?',
    answer: 'Koryo-dynastin och den lärde/orubblige krigarens starka anda',
    options: [
      'Koryo-dynastin och den lärde/orubblige krigarens starka anda',
      'Vattnets följsamhet',
      'Himmel och jord i begynnelsen',
      'En slätt som ger liv'
    ]
  },
  {
    id: 'ext-t18',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder "Keumgang" (2:a Dan-mönstret)?',
    answer: 'Diamant – hårdhet, styrka och berget Keumgang',
    options: [
      'Diamant – hårdhet, styrka och berget Keumgang',
      'Det ljusa berget',
      'Tio symboler för långt liv',
      'Enhet mellan kropp och sinne'
    ]
  },
  {
    id: 'ext-t19',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad betyder "Taebaek" (3:e Dan-mönstret)?',
    answer: 'Det ljusa berget (kopplat till koreanska mytologin om Tangun)',
    options: [
      'Det ljusa berget (kopplat till koreanska mytologin om Tangun)',
      'Diamantens hårdhet',
      'Himmelens kraft',
      'Slätten'
    ]
  },
  {
    id: 'ext-t20',
    topic: 'kukkiwon',
    source: 'Kukkiwon Teknikreferens',
    prompt: 'Vad rekommenderar Kukkiwon för att lättare lyckas med Ppaegi (losstagning)?',
    answer: 'Bryta motståndarens balans (t.ex. steg/knuff) och skydda ansiktet med motsatt hand',
    options: [
      'Bryta motståndarens balans (t.ex. steg/knuff) och skydda ansiktet med motsatt hand',
      'Stå helt stilla och dra rakt bakåt',
      'Sänka båda händerna till midjan',
      'Blunda och snurra 360 grader'
    ]
  }
];
