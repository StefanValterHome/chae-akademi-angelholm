/**
 * Referensmaterial för Chae Taekwondo Ängelholm – Akademi
 * Källor: Graderingshäfte v4.02 (2026), Bältesfärgernas betydelse.docx, poomsae.docx
 */

export const TAEKWONDO_OATH = [
  'Jag skall följa alla Taekwondo regler',
  'Jag skall respektera instruktörer och alla seniorer',
  'Jag skall aldrig missbruka Taekwondo',
  'Jag skall bli en förkämpe för frihet och rättvisa',
  'Jag skall bygga en fredligare värld'
];

export const RAINBOW_STRIPES = [
  { color: '#0f172a', name: 'Svart streck', label: 'Poomsae (Mönster)' },
  { color: '#1d4ed8', name: 'Blått streck', label: 'Fight (Kyorugi)' },
  { color: '#eab308', name: 'Gult streck', label: 'Breaking (Kross)' },
  { color: '#16a34a', name: 'Grönt streck', label: 'Fysik' },
  { color: '#dc2626', name: 'Rött streck', label: 'Självförsvar' }
];

export const GRADING_INFO = {
  intro:
    'En gradering är ett test av dina kunskaper i Taekwondo. Som nybörjare får du ditt vita bälte (10 Gup) och graderar sedan nedåt mot 1 Gup och svart bälte. Alla tidigare krav och poomsae ingår alltid i din nya grad.',
  beginnerLevel:
    'Vi använder "regnbågsbälten" (Gup 10–4) där fem moment kan godkännas under terminen och markeras med färgade streck på bältet. På graderingen testas även teori/glosor och grundtekniker (medelpoäng 5 krävs; godkända moment kan inte sänkas, men kan höja snittet).',
  advancedLevel:
    'På avancerad nivå (Gup 3–1) tilldelas gradering av instruktörerna (inga regnbågsbälten). Eleven ska representera klubben i två tävlingar per termin, fungera som assisterande instruktör och ses som aspirant till svart bälte.',
  registration:
    'Gradering kostar 300 kr via klubbens Swish (eventuellt bälte ingår). Anmälan och betalning ska ske senast 1 vecka före graderingen – ange elevens namn på betalningen. Tala alltid med instruktören och känn dig redo innan du anmäler dig.',
  firstGrading:
    'Elever under 12 år graderar till vitt bälte med gult streck (9,5 Gup) första gången. Elever 12 år och uppåt graderar direkt till gult bälte (9 Gup).',
  blackBeltNote:
    'Svart bälte tar normalt 4–10 år. För 1 Dan krävs minst 15 års ålder (under 15 år kallas graden Poom). Gradering för 1–3 Dan görs på klubben av Huvudinstruktör Stefan, och 4 Dan och uppåt av Master Ali.',
  scheduleSteps: [
    'Uppställning samt kontroll av Dobok, Tti, finger- och tånaglar.',
    'Uppvärmning – de högre graderade turas om att hålla i den.',
    'Grundtekniker, spark- och slagtekniker (på stället och gående).',
    '1–3-stegssparring i par samt självförsvar i par eller grupp.',
    'Kamp (med eller utan väst och hjälm), 1 mot 1 enligt WT-regler.',
    'Mönster (Poomsae) i grupp och bältesordning.',
    'Krosstekniker (2 eller flera plattor sparkas eller slås sönder).',
    'Teoriprov samt utdelning av STF:s gup-diplom.',
    'Räkna med att en gradering tar cirka 3–4 timmar.'
  ]
};

export const BELT_MEANINGS = [
  {
    colorName: 'Vitt bälte',
    hex: '#f8fafc',
    border: '#cbd5e1',
    keyword: 'Renhet & öppenhet',
    description:
      'Det vita bältet representerar renhet, oskuld och ett oskrivet blad. Det visar på den öppenhet, nyfikenhet och tillit till instruktören som behövs för att börja lära sig Taekwondo.'
  },
  {
    colorName: 'Gult bälte',
    hex: '#facc15',
    border: '#ca8a04',
    keyword: 'Sanning & fröet',
    description:
      'Det gula bältet representerar sanning och det planterade fröet. Grunden måste vara stark och eleven ärlig mot sig själv för att framtida tillväxt ska bli möjlig.'
  },
  {
    colorName: 'Grönt bälte',
    hex: '#16a34a',
    border: '#15803d',
    keyword: 'Tillväxt & utveckling',
    description:
      'Det gröna bältet betecknar tillväxt och liv. Precis som en planta som växer framåt påminner det gröna bältet om att alltid fortsätta utvecklas och inte stanna i gamla meriter.'
  },
  {
    colorName: 'Blått bälte',
    hex: '#1d4ed8',
    border: '#1e3a8a',
    keyword: 'Himlen, djup & vilja',
    description:
      'Det blåa bältet symboliserar himlen och havets djup – individens förstånd, mognad och mentala styrka. Hårda tider varar inte för evigt, men ett starkt sinne gör det.'
  },
  {
    colorName: 'Rött bälte',
    hex: '#dc2626',
    border: '#991b1b',
    keyword: 'Solen, energi & kontroll',
    description:
      'Det röda bältet representerar solen, ljuset och energin från träningen. Genom fysisk och mental disciplin byggs mod, självkontroll och den "okuvliga anden" inför svart bälte.'
  },
  {
    colorName: 'Svart bälte',
    hex: '#0f172a',
    border: '#020617',
    keyword: 'Mognad, stolthet & ny början',
    description:
      'Det svarta bältet förenar alla tidigare bältesfärger och står för värdighet, mental styrka och ansvar. Det är inte slutet på resan utan början på djupare träning och ledarskap.'
  }
];
