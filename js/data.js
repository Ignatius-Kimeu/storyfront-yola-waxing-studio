// Single source of truth for Yola's details, menu, offers, reviews and media.
// Sources: their IG/TikTok/Facebook (Sept 2026 screenshots) + their public Google listing (checked 1 Oct 2026).

export const BIZ = {
  name: 'Yola Waxing Studio',
  phone: '0742 864 032',
  tel: '+254742864032',
  wa: '254742864032',
  email: 'yolawaxingstudio@gmail.com',
  placeId: 'ChIJBRXnLAARLxgRXw1obDGVljM',
  reviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJBRXnLAARLxgRXw1obDGVljM',
  mapsUrl: 'https://www.google.com/maps/place/?q=place_id:ChIJBRXnLAARLxgRXw1obDGVljM',
  rating: '5.0', reviewCount: 17,
  ig: 'https://www.instagram.com/yolawaxingstudio/',
  tiktok: 'https://www.tiktok.com/@yola.waxing.studio',
  fb: 'https://www.facebook.com/people/Yola-Waxing-Studio/61561408047328/',
  // Same hours on IG stories, flyers and Google. Sunday hours also apply on public holidays (per their flyer).
  hours: { weekday: [8 * 60, 20 * 60], sunday: [10 * 60, 18 * 60 + 30] },
  branches: {
    queensway: {
      key: 'queensway', name: 'Queensway House', short: 'Queensway', tag: 'Main branch · every service',
      addr: '2nd Floor, Room 6, Queensway House, Kaunda Street, Nairobi CBD',
      landmarks: 'Opposite the Old Mutual building along Kimathi Street — near Sarova Stanley, Corner House & IPS Building.',
      maps: 'https://www.google.com/maps/place/?q=place_id:ChIJBRXnLAARLxgRXw1obDGVljM',
      embed: 'https://www.google.com/maps?q=Yola+Waxing+Studio,+Queensway+House,+Kaunda+Street,+Nairobi&output=embed',
      all: true,
    },
    stanbank: {
      key: 'stanbank', name: 'Stanbank House', short: 'Stanbank', tag: 'Sub-branch · waxing & facials',
      addr: '3rd Floor, Room 21, Stanbank House, Moi Avenue, Nairobi CBD',
      landmarks: 'Right next to the National Archives on Moi Avenue — the same building as Mr Price and Zetech University.',
      // no separate Google listing for this branch, so the map pin is an address search
      maps: 'https://www.google.com/maps/search/?api=1&query=Stanbank+House+Moi+Avenue+Nairobi',
      embed: 'https://www.google.com/maps?q=Stanbank+House,+Moi+Avenue,+Nairobi&output=embed',
      all: false, // their flyer: "Only waxing and facials treatments are available in this spa"
    },
  },
};

// ---- Menu ----------------------------------------------------------------
// Ladies' waxing comes from the newer IG menus (Sugar / Honey / Hard). Men's waxing only appears on the older
// TikTok "Price list" — kept per the brief but flagged below, so worth a quick confirm with the owner.
// kind: 'wax' | 'face' | 'massage' | 'body' | 'lash'  (Stanbank only offers 'wax' + 'face')
const W = (n, p, note) => ({ n, p, note });
export const MENU = [
  { id: 'sugar', label: 'Sugar wax', sub: 'Ladies · our gentlest everyday wax', kind: 'wax', items: [
    W('Under-arm', 350), W('Brazilian', 800), W('Under-arm + Brazilian', 950),
    W('Brazilian + Under-arm + Mini Vajacial', 1500), W('Brazilian + Under-arm + Full Vajacial', 1950),
    W('Brazilian + Full Vajacial', 1500), W('Full Vajacial', 1000), W('Mini Vajacial', 500),
    W('Chin', 250), W('Upper lip', 250), W('Eyebrows', 300), W('Whole face', 850),
    W('Full leg', 1750, 'Thigh to toe'), W('Half leg', 1300, 'Knee to toe'),
    W('Full hand', 850, 'Shoulder to wrist'), W('Half hand', 650, 'Elbow to wrist'), W('Full body', 4800),
  ]},
  { id: 'honey', label: 'Honey wax', sub: 'Ladies · less irritating, hair thins faster', kind: 'wax', items: [
    W('Under-arm', 500), W('Brazilian', 1200), W('Under-arm + Brazilian', 1700),
    W('Brazilian + Under-arm + Mini Vajacial', 2200), W('Brazilian + Under-arm + Full Vajacial', 2700),
    W('Brazilian + Full Vajacial', 2200), W('Brazilian + Mini Vajacial', 1700),
    W('Upper lip', 300), W('Chin', 300), W('Eyebrows', 400), W('Whole face', 1200),
    W('Full legs', 2250, 'Thigh to toe'), W('Half legs', 1800, 'Knee to toe'),
    W('Full hand', 1250, 'Shoulder to wrist'), W('Half hand', 1050, 'Elbow to wrist'), W('Full body', 6000),
  ]},
  { id: 'hard', label: 'Hard wax', sub: 'Ladies · peel-off, kind to sensitive areas', kind: 'wax', items: [
    W('Under-arm', 500), W('Brazilian', 1200), W('Brazilian + Under-arm', 1700),
    W('Brazilian + Under-arm + Full Vajacial', 2700), W('Brazilian + Under-arm + Mini Vajacial', 2200),
    W('Brazilian + Mini Vajacial', 1700), W('Brazilian + Full Vajacial', 2200),
    W('Upper lip', 300), W('Chin', 300), W('Eyebrows', 400), W('Whole face', 1200),
  ]},
  // heads up: men's prices are from the older TikTok price list (no newer version seen) — confirm before going live
  { id: 'men', label: "Men's waxing", sub: 'Manzilian, chest, back & more', kind: 'wax', unconfirmed: true, items: [
    W('Manzilian', 1500), W('Manzilian + Under-arm', 2000), W('Chest', 850), W('Tummy', 800), W('Tummy + Chest', 1600),
    W('Under-arm', 500), W('Half arm', 800), W('Full arms', 1500), W('Full legs', 2500), W('Face', 1000), W('Chin', 800), W('Full body', 6000),
  ]},
  { id: 'massage', label: 'Massage', sub: 'Queensway House · 60 or 90 minutes', kind: 'massage', items: [
    W('Swedish (full body)', 3000, '60 min · KSh 4,000 for 90 min'), W('Aromatherapy', 3500, '60 min · KSh 4,500 for 90 min'),
    W('Deep tissue', 4000, '60 min · KSh 5,000 for 90 min'), W('Hot stone', 4500, '60 min · KSh 5,500 for 90 min'),
    W('Pre-natal', 3000, '60 min · KSh 4,000 for 90 min'),
    W('Back massage (Indian head)', 1500), W('Leg massage (reflexology)', 1700),
  ]},
  // facial / scrub prices weren't on any menu we saw — they only show up inside combos, so these say "ask"
  { id: 'glow', label: 'Face, body & lashes', sub: 'Facials, scrubs and cluster lashes', kind: 'mixed', items: [
    { n: 'Classic facial + dermaplaning', p: null, note: 'Price on WhatsApp', kind: 'face' },
    { n: 'Steaming & extraction', p: null, note: 'Price on WhatsApp', kind: 'face' },
    { n: 'Full body scrub', p: null, note: 'Queensway House · price on WhatsApp', kind: 'body' },
    { n: 'Cluster lashes', p: 1500, note: 'Lasts up to 4 weeks · Queensway House', kind: 'lash' },
  ]},
];

// Undated on purpose — the dated July/Aug combos have expired, so only these two (no end date given) are shown.
export const OFFERS = [
  { id: 'happy', tag: 'Happy hour', when: 'Mon – Wed · 8am to 11am', title: 'Brazilian + Under-arms + Full Vajacial', price: 1500, was: 1950,
    note: 'Our early-bird treat. Usually KSh 1,950 on the sugar-wax menu.' },
  { id: 'girlie', tag: 'Hello Girlie combo', when: 'Sugar waxing', title: 'Brazilian + Under-arms + Bikini steaming + Ingrown-hair extraction', price: 950,
    note: 'Smooth, steamed and extracted — everything a first-timer needs.' },
];

// Verbatim from their public Google listing (5.0, 17 reviews) — the 10 that have written text.
export const GOOGLE_REVIEWS = [
  { name: 'Wambui Nganga', text: "This place is truly fantastic — from the moment you walk in, you'll notice the excellent customer service and a welcoming atmosphere. The hygiene standards are impressive, making it one of the friendliest places I've ever visited. Becky truly made my stay special from start to finish, and I felt right at home throughout my visit.", first: false, top: true },
  { name: 'Ruth Kukwai', text: "I had a great experience here. The team so friendly, the place super clean, and the waxing was smooth with no pain or irritation. I'll surely come back!", top: true },
  { name: 'Lorraine Modi', text: 'Customer service and hygiene is top notch!!! They keep time and communicate effectively.', top: true },
  { name: 'Doris Mwangi', text: 'My go-to waxing place, very clean, professional staff who always make the sessions enjoyable… would highly recommend 💯❤️' },
  { name: 'Lucinda Odhiambo', text: 'These ladies are sooo professional. I have been there a couple of times and I love how Becky handles me 😊' },
  { name: 'Marine Akasa', text: 'Had one of the best experiences — Karen you are such a darling, definitely coming back.' },
  { name: 'Jane Mwihaki', text: 'Visited on Tuesday, great experience. Thanks to Karen for the patience. Was a good experience.' },
  { name: 'Karen Seka', text: 'The spa is super cute, and the aesthetics are so calming. Definitely loved it.' },
  { name: 'Rebecca Waweru', text: 'The best waxing spa in Nairobi. The services are top notch.' },
  { name: 'T.', text: 'A really lovely space, with attentive staff. 10/10 really enjoyed my experience!' },
];

// Transcribed from the TESTIMONIALS highlight on their Instagram. Clients' names/avatars left out on purpose;
// therapists' names kept exactly as each client spelled them (Karen / Caren both appear).
export const DM_REVIEWS = [
  { text: "Lemme tell you — I was there and genuinely you guys exceeded my expectations. From the reception, then I met Josephine, OMG. She's so friendly, she educated me before the waxing, made sure I was relaxed before we started. I have done waxing and they have all been painful; for the first time it felt so comfortable. I guess it's because she made little conversations between the session. Nimetoka na skin care routine hata 😂", gloss: '“I even left with a skincare routine”', staff: 'Josephine', first: false, src: 'Instagram DM' },
  { text: "Careeeenn! I had my very first Brazilian wax yesterday and oh my days, she was very gentle and warm. She's the reason I'm now considering never ever shaving again.", staff: 'Caren', first: true, src: 'Instagram DM' },
  { text: "Came in and got waxed by Becky ❤️ and my friend was waxed by Joyce. Thank you so much. We loved the service as first timers and you've secured a customer for life ❤️✨", staff: 'Becky & Joyce', first: true, src: 'WhatsApp' },
  { text: 'Hey, I am just from getting waxed — Tecla did it for me! And as always Yola waxing is painless. I am giving Tecla her flowers.', staff: 'Tecla', src: 'Instagram DM' },
  { text: 'Hi… was at the Stanbank branch and I was served by Mercy. She made my first time a beautiful experience… I’m happy and I’ll come back again.', staff: 'Mercy', first: true, src: 'Instagram DM' },
  { text: "Found her, went earlier… she sure does a good job. Na huyo receptionist aongezwe salary 😂 she's so welcoming and warm.", gloss: '“…and that receptionist deserves a raise”', staff: 'Mercy', src: 'Instagram DM' },
  { text: 'Hello, I wanna appreciate Josphine for a great job she did — being a first timer, I’m impressed. I’ll definitely be back.', staff: 'Josephine', first: true, src: 'Instagram DM' },
  { text: 'Heyyy, I really liked your services yesterday and omg Caren was the best… guess who you gonna see again next month same time 😁', staff: 'Caren', src: 'Instagram DM' },
  { text: 'I visited today and let me tell you… YOU’RE THE BEST I HAVE EXPERIENCED. Very good customer care. I appreciate Caren, she did well… thank you.', staff: 'Caren', src: 'Instagram comment' },
  { text: 'Had great service by Karen. Thank you. Sure — will be back.', staff: 'Karen', src: 'WhatsApp' },
  { text: 'Thank you for your amazing services 🫶 I’ll definitely be back ❤️', src: 'Instagram DM' },
];

// View counts only where TikTok showed them (screenshots, 30 Sept 2026) — no made-up numbers for the rest.
export const FILMS = [
  { id: 'facial-glow', title: 'The glow facial', desc: 'Cleanse, mask, sheet mask — start to finish.', views: '186.1K', svc: 'Facial' },
  { id: 'studio-tour', title: 'Walk through the studio', desc: 'Reception, lounge and treatment rooms.', views: '50.1K', svc: 'Studio tour' },
  { id: 'body-scrub-ritual', title: 'The full-body scrub ritual', desc: 'Mixed fresh, applied head to toe.', views: '26.6K', svc: 'Body scrub' },
  { id: 'swedish-massage', title: 'Swedish massage', desc: 'Full body, 60 minutes, KSh 3,000.', svc: 'Swedish massage' },
  { id: 'dermaplaning-facial', title: 'Facial + dermaplaning', desc: 'Peach fuzz off, glow on.', svc: 'Dermaplaning' },
  { id: 'full-body-massage', title: 'Full-body massage', desc: 'Shoulders, arms, legs — all of it.', svc: 'Massage' },
  { id: 'scrub-pov', title: 'POV: you scrubbed the stress away', desc: 'Smooth skin, clear mind.', svc: 'Body scrub' },
];

// Photos (and the studio-tour video): which branch they were shot at isn't stated anywhere, so they're labelled "the studio", not a branch.
export const PHOTOS = [
  { src: 'images/team.webp', label: 'The team', cap: 'The Yola team at the lit YW arch in reception.', alt: 'Six Yola Waxing Studio therapists in pink branded t-shirts smiling at the fluted reception counter under the glowing YW logo arch' },
  { src: 'images/reception.webp', label: 'Reception', cap: 'Reception — the glowing YW arch you look for when you walk in.', alt: 'Reception desk with white and peach fluted panels, a backlit YW logo arch and a pendant light over herringbone parquet' },
  { src: 'images/massage-suite.webp', label: 'Massage suite', cap: 'Massage suite: robes, fresh towels and sheer daylight.', alt: 'A client in a white robe and hair cap looking out through sheer curtains beside a massage bed set with folded towels and plants' },
  { src: 'images/wax-room.webp', label: 'Wax room', cap: 'A private wax room — fresh linens and warmers ready.', alt: 'Private waxing room with a linen-covered treatment bed, wax warmers and a sink under peach-lit cabinets' },
  { src: 'images/facial-bed.webp', label: 'Facial bed', cap: 'Facial set-up: steamer, ring light and Yola-embroidered linens.', alt: 'Facial bed with a Yola-embroidered pillow, striped pink towels, skincare bowls and a pink ring light' },
  { src: 'images/lounge.webp', label: 'Lounge', cap: 'The lounge — blush velvet under the leaf mural.', alt: 'Blush velvet sofa with cushions inside a lit archway decorated with a peach leaf mural, on a glossy parquet floor' },
];

export const kes = n => 'KSh ' + n.toLocaleString('en-KE');
export const waLink = msg => `https://wa.me/${BIZ.wa}?text=${encodeURIComponent(msg)}`;
