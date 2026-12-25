export interface RxItem {
  code: string;
  title: string;
  dosage: string;
  directions: string;
}

export interface WishItem {
  id: number;
  category: 'Sisterhood' | 'Future Doctor' | 'Winter Magic' | 'Dreams';
  title: string;
  message: string;
}

export const BIRTHDAY_CONFIG = {
  recipientFullName: 'Divya Tiwari',
  recipientNickName: 'Divya Dii',
  songName: 'Divya Diya',
  age: 23,
  dateLabel: 'December 26, 2026',
  graduationYear: '2026',
  doctorTitle: 'Future Dr. Divya Tiwari',
  brotherSignature: 'Your Proud Little Brother',
  cakePlaqueText: 'DIVYA • 23',

  brotherLetter: {
    salutation: 'Dearest Divya Dii,',
    paragraphs: [
      'Happy 23rd Birthday to the brightest light in our family—my sister, my quiet shield, and very soon, Dr. Divya Tiwari.',
      'As this year closes, you are standing at the threshold of graduation after years of late-night studying, heavy textbooks, hospital rounds, and moments where you gave everything you had without ever asking for applause. Watching your dedication up close has been the greatest inspiration of my life.',
      'People see the future doctor stepping forward in a white coat, ready to heal the world—but I also know the big sister who still checks on me, protects me in small ways every day, and makes our home feel warm just by walking into the room.',
      'Because your birthday arrives the morning after Christmas, I made sure even Santa took a detour before heading back to the North Pole—just to celebrate the day the world got kinder twenty-three years ago.',
      'May 23 bring you effortless laughter, the sweetest graduation victory, calm mornings, and every single dream you have quietly carried in your heart. No matter how tall your titles grow, you will always be my favorite Divya Diya.',
    ],
    closing: 'Always cheering loudest for you,',
  },

  graduationTribute: {
    badge: 'FINAL YEAR • CLASS OF 2026',
    headline: 'Almost Official: Dr. Divya Tiwari',
    summary:
      'Countless hours of anatomy, clinical postings, caffeine-fueled revisions, and unwavering empathy are about to turn into two life-changing letters in front of your name.',
    milestones: [
      { label: 'Heart Rate Status', value: '23 BPM of Pure Joy' },
      { label: 'Academic Chapter', value: 'Final Year Graduate (2026)' },
      { label: 'Diagnosis', value: '100% Unstoppable & Deeply Loved' },
      { label: 'Prognosis', value: 'Extraordinary Career Ahead' },
    ],
  },

  rxPrescription: {
    rxNumber: 'RX-2612-23',
    clinicName: 'Department of Brotherly Pride & Winter Joy',
    patientName: 'Divya Tiwari (Soon-to-be Dr. Divya)',
    dateIssued: '26 DEC 2026',
    items: [
      {
        code: 'Rx 01',
        title: 'Infinite Smiles & Peace of Mind',
        dosage: '1,000 mg • Taken Daily',
        directions: 'Zero stress allowed as you cross the final-year finish line.',
      },
      {
        code: 'Rx 02',
        title: 'Celebration & Warm Velvet Cake',
        dosage: '3 Generous Tiers • PRN (As Needed)',
        directions: 'Best enjoyed right after making your 23rd birthday wish.',
      },
      {
        code: 'Rx 03',
        title: 'Unshakable Confidence',
        dosage: 'Stat • Unlimited Refills',
        directions:
          'Remember how brilliant, resilient, and compassionate you truly are.',
      },
      {
        code: 'Rx 04',
        title: 'Little Brother Backup Guarantee',
        dosage: '24/7 Lifetime Coverage',
        directions:
          'Valid across every hospital shift, milestone, and celebration forever.',
      },
    ] satisfies RxItem[],
  },

  santaNote: {
    tag: 'NORTH POLE SPECIAL DISPATCH • DEC 26',
    title: "Santa's Dec 26 Encore Stop",
    message:
      'Ho, ho, hold on! Santa nearly parked the sleigh back in Lapland after Christmas Eve—until the North Pole radar lit up with a 23rd Birthday celebration for Divya Tiwari! For staying kind through every tough medical exam and inspiring your younger brother every single day, you stay permanently at the very top of the Golden Nice List.',
    giftBadge: 'Unlocked Keepsake: Golden Stethoscope & Graduation Tassel ’26',
  },

  wishes23: [
    {
      id: 1,
      category: 'Future Doctor',
      title: 'The White Coat Moment',
      message: 'May the day you wear your graduate coat officially feel pure magic.',
    },
    {
      id: 2,
      category: 'Sisterhood',
      title: 'Forever My First Role Model',
      message: 'Everything admirable I try to learn, I saw in you first, Dii.',
    },
    {
      id: 3,
      category: 'Winter Magic',
      title: 'December 26 Glow',
      message: 'Born right when the world is wrapped in fairy lights and goodwill.',
    },
    {
      id: 4,
      category: 'Future Doctor',
      title: 'Dr. Divya Tiwari',
      message: 'Just saying those three words out loud fills our whole home with joy.',
    },
    {
      id: 5,
      category: 'Dreams',
      title: 'Restful Mornings',
      message: 'May 23 bring mornings without alarms and evenings full of laughter.',
    },
    {
      id: 6,
      category: 'Sisterhood',
      title: 'Our Unspoken Bond',
      message: 'No matter how busy life gets, I am always in your corner.',
    },
    {
      id: 7,
      category: 'Winter Magic',
      title: 'Santa Approved',
      message: 'Even Rudolph agreed to an extra flight for your 23rd.',
    },
    {
      id: 8,
      category: 'Dreams',
      title: 'Happy 23rd, Divya Diya!',
      message: 'May life give back to you tenfold all the love you pour into others.',
    },
  ] satisfies WishItem[],

  medicalCollege: {
    badge: 'ALMA MATER • CLASS OF 2026',
    name: 'Uttar Pradesh University of Medical Sciences',
    shortName: 'UPUMS, Saifai',
    formerName: 'Formerly U.P. Rural Institute of Medical Sciences & Research (UPRIMS&R)',
    location: 'Saifai, Etawah District, Uttar Pradesh – 206130, India',
    established: 'Est. Dec 15, 2005 • State Medical University (Act 15 of 2016)',
    coordinatesDecimal: '26.9608041° N, 78.9606463° E',
    coordinatesDms: '26°57′39″N, 78°57′38″E',
    lat: 26.9608041,
    lng: 78.9606463,
    summary:
      'Where late-night revisions, clinical postings, ward rounds, and lifelong friendships shaped Future Dr. Divya Tiwari—at the heart of Saifai’s state medical university and tertiary teaching hospital campus.',
    highlights: [
      { label: 'Campus', value: 'Saifai, Etawah (U.P.)' },
      { label: 'PIN Code', value: '206130' },
      { label: 'Coordinates', value: '26°57′39″N, 78°57′38″E' },
    ],
  },

  songLyrics: [
    { timeStart: 0.0, timeEnd: 3.4, line: 'Happy Birthday to You...' },
    { timeStart: 3.4, timeEnd: 6.8, line: 'Happy Birthday to You...' },
    { timeStart: 6.8, timeEnd: 10.6, line: 'Happy Birthday Dear Divya Diya ✨' },
    { timeStart: 10.6, timeEnd: 15.0, line: 'Happy 23rd Birthday to You! 🩺🎂' },
  ],
};
