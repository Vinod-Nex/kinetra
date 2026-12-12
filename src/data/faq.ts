export type FaqCategory = 'Kit' | 'Software' | 'Compliance' | 'Pilot' | 'Orders' | 'Support';

export interface FaqEntry {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_ENTRIES: FaqEntry[] = [
  // --- Product / kit ---
  {
    id: 'faq-what-is-kinetra',
    category: 'Kit',
    question: 'What is KINETRA.?',
    answer:
      'KINETRA. is an AI performance vest with a first-person camera. It fuses body data and the player\'s own view of the game into one replay, so athletes and coaches can review workload alongside what the player actually saw.',
  },
  {
    id: 'faq-how-camera-works',
    category: 'Kit',
    question: 'How does the camera work?',
    answer:
      'A small chest-mounted camera records first-person video during sessions. The video syncs with body telemetry so you can replay key moments next to workload metrics in the app and web dashboard.',
  },
  {
    id: 'faq-subscription',
    category: 'Kit',
    question: 'Do I need a subscription?',
    answer:
      'No subscription is planned. The complete kit covers the vest hardware, chest camera, back sensor pod, mobile app, and web dashboard.',
  },
  {
    id: 'faq-sports',
    category: 'Kit',
    question: 'Which sports is it for?',
    answer:
      'Field and court team sports — football, rugby, basketball, hockey, and similar. It is not designed for swimming or full-contact sports where the vest could be compromised.',
  },
  {
    id: 'faq-battery',
    category: 'Kit',
    question: 'What is the battery life?',
    answer:
      'The vest and camera are designed for a full 90-minute match plus warm-up on a single charge. Exact figures are illustrative until the 2027 validation testing.',
  },
  {
    id: 'faq-price',
    category: 'Orders',
    question: 'How much is it?',
    answer:
      'The complete kit is planned at EUR 799 including VAT. KINETRA. is not on general sale yet; register for the 2027 pilot at /pilot.',
  },
  {
    id: 'faq-availability',
    category: 'Orders',
    question: 'When can I buy it?',
    answer:
      'Not yet. 2027 is the build and pilot year, and pilot places are limited. General availability is targeted after the pilot. Join the pilot waitlist at /pilot.',
  },
  {
    id: 'faq-club-logo',
    category: 'Kit',
    question: 'Can I add my club logo?',
    answer:
      'Yes. Clubs in the pilot and bulk orders can add their crest or logo to the vest. Single retail units ship in the standard colourway.',
  },
  // --- Data & privacy ---
  {
    id: 'faq-data-use',
    category: 'Software',
    question: 'How is my data used?',
    answer:
      'To generate your replays and workload insights. We do not sell athlete data. The platform is GDPR-first by design.',
  },
  {
    id: 'faq-data-ownership',
    category: 'Software',
    question: 'Who owns my data?',
    answer:
      'You do. The athlete stays in control of their video and body telemetry. Sharing is explicit and controlled by you.',
  },
  {
    id: 'faq-coach-access',
    category: 'Software',
    question: 'Can my coach see my data?',
    answer:
      'Only if you share it. Coaches never get automatic access to an athlete\'s recordings or telemetry.',
  },
  {
    id: 'faq-medical-device',
    category: 'Compliance',
    question: 'Is KINETRA. a medical device?',
    answer:
      'No. KINETRA. provides workload and injury-risk insights only — not medical advice, diagnosis, or injury prevention guarantees.',
  },
  {
    id: 'faq-data-delete',
    category: 'Software',
    question: 'Can I delete my data?',
    answer:
      'Yes. Under our GDPR-first approach you can ask to see, correct, or delete your data at any time. Contact us and we will action it.',
  },
  {
    id: 'faq-minors',
    category: 'Compliance',
    question: 'Are there extra safeguards for minors?',
    answer:
      'Yes. The GDPR-first architecture includes extra safeguards for minors, and explicit sharing controls apply to all accounts.',
  },
  // --- Compliance / testing ---
  {
    id: 'faq-ce-fifa',
    category: 'Compliance',
    question: 'Is KINETRA. CE-certified or FIFA-approved?',
    answer:
      'Not yet. CE compliance testing, FIFA EPTS testing, and a university validation study are planned for the 2027 pilot phase. Nothing is FIFA approved today.',
  },
  {
    id: 'faq-ispo',
    category: 'Compliance',
    question: 'Will KINETRA. be at ISPO Munich?',
    answer:
      'ISPO Munich 2029 is planned as a trade show appearance. Nothing is booked or confirmed, and we will share dates here when they are.',
  },
  {
    id: 'faq-university',
    category: 'Pilot',
    question: 'Is there a university validation study?',
    answer:
      'Yes — a university validation study is planned as part of the 2027 pilot phase, alongside club testing and CE/FIFA EPTS preparation.',
  },
  // --- Pilot ---
  {
    id: 'faq-what-is-pilot',
    category: 'Pilot',
    question: 'What is the pilot?',
    answer:
      'A limited 2027 build and pilot program for selected athletes, coaches, clubs, and universities to validate the vest, camera, and replay app before wider release.',
  },
  {
    id: 'faq-pilot-places',
    category: 'Pilot',
    question: 'How many pilot places are there?',
    answer:
      'Places are limited. Register your interest at /pilot and we will be in touch when places open for your sport or organisation.',
  },
  {
    id: 'faq-pilot-year',
    category: 'Pilot',
    question: 'Why 2027?',
    answer:
      '2027 is the build and pilot year: hardware validation, CE compliance testing, FIFA EPTS testing, and the university study all take place then.',
  },
  // --- Support ---
  {
    id: 'faq-support-contact',
    category: 'Support',
    question: 'How do I contact support?',
    answer:
      'Email hello@kinetra.sport. We aim to reply within 5 working days. The help centre at /support covers setup, pairing, orders, and warranty.',
  },
  {
    id: 'faq-response-time',
    category: 'Support',
    question: 'How long does support take to reply?',
    answer:
      'We aim to reply within 5 working days. Pilot, press, and partnership emails go to the same team inbox.',
  },
  {
    id: 'faq-warranty',
    category: 'Support',
    question: 'What is the warranty?',
    answer:
      'Warranty details are on the warranty page. Every kit is covered against manufacturing faults; wear and accidental damage are handled case by case.',
  },
];
