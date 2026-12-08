import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Shades Skin & Hair Care - Malviya Nagar, Jaipur)
   Address: 27, Opp. GT Road, Next to Kanha, Kalyan Colony, D-Block,
            Crystal Court Mall, Malviya Nagar, Jaipur, Rajasthan 302017
   Legacy: Established around 2000 (25+ years of experience in Jaipur)
   Identity: Women-owned, welcoming, LGBTQ+ friendly, kid-friendly salon
   Timings: Open till 8:30 PM | 725+ Reviews
   Full Services Analyzed from Google Profile & Services Menu:
   1. Haircuts & Styling (Women, Men & Kids):
      - Haircuts, kids' cuts, haircuts & hairstyles for men, shaving
      - Curly hair styling, braiding, blowouts / blow dry, cut & finish,
        shampoo & conditioning, head & oil massages
   2. Hair Coloring & Advanced Hair Treatments:
      - Hair coloring, highlights, balayage, ombre hair color, grey coverage,
        colour consultations, L'Oreal hair spa, keratin treatments, hair botox,
        nanoplastia, hair smoothening, rebonding, permanent straightening & perms
   3. Bridal, Party & Groom Makeup:
      - Bridal makeup, engagement, sangeet, haldi, party makeup, eye makeup,
        groom makeup, bridal services & wedding packages
   4. Skin Care, Facials & Body Spa:
      - Relaxing facials, face massages, skin peeling, body polishing,
        body spa, relaxing massage, full arms/legs body waxing & hair threading
   5. Nails, Manicure & Pedicure:
      - Nail art, gel nails, acrylic nails, nail extensions, regular manicure,
        pedicure & hands and feet treatments
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Shades Skin & Hair Care team';
const SHOP_WORD = 'beauty salon, hair studio and skin care lounge';
const PRODUCT_WORD = 'haircuts, hair color or treatments, bridal or party makeup, facials, spa or nail extensions';

// Salon Service & Treatment Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'haircut|blowdry|blowout|styling|men|kids|braiding|curly',                   w: 10, variants: [['Haircut & Blowdry Styling', 5], ['Men & Kids Haircut', 3], ['Cut & Finish Styling', 3]] },
  { n: 'keratin|botox|nanoplastia|smoothening|rebonding|straightening|hair spa',    w: 10, variants: [['Keratin & Hair Botox Treatment', 4], ['Nanoplastia & Smoothening', 4], ["L'Oreal Hair Spa", 4]] },
  { n: 'color|colour|balayage|ombre|highlights|grey hair',                          w: 9,  variants: [['Balayage & Hair Highlights', 4], ['Global Hair Color & Consultation', 4]] },
  { n: 'bridal|party makeup|engagement|sangeet|haldi|groom makeup|wedding',         w: 10, variants: [['Bridal & Wedding Makeup', 5], ['Party, Sangeet & Haldi Makeup', 4], ['Groom Makeup & Styling', 2]] },
  { n: 'facial|skin|face massage|body polishing|body spa|waxing|threading|peeling', w: 9,  variants: [['Relaxing Facial & Face Massage', 5], ['Body Spa & Polishing', 3], ['Waxing & Threading', 2]] },
  { n: 'nail|nails|gel nails|acrylic|nail art|manicure|pedicure',                   w: 8,  variants: [['Gel & Acrylic Nail Extensions', 4], ['Nail Art & Manicure-Pedicure', 4]] },
];

// Dedicated Local SEO Keywords covering Malviya Nagar, Crystal Court Mall, GT Road & Jaipur
const SEO_KEYWORDS = [
  'best beauty salon in Malviya Nagar Jaipur',
  'Shades Skin and Hair Care Malviya Nagar',
  'best hair salon near Crystal Court Mall Jaipur',
  'bridal makeup artist in Malviya Nagar Jaipur',
  'keratin and hair botox treatment in Jaipur',
  'nanoplastia and hair smoothening in Malviya Nagar',
  'balayage and hair highlights in Malviya Nagar Jaipur',
  "L'Oreal hair spa salon in Malviya Nagar",
  'gel nails and nail extensions in Malviya Nagar Jaipur',
  'relaxing facial and skin care in Malviya Nagar',
  'salon near GT Road and Kanha Malviya Nagar',
  'party and engagement makeup in Malviya Nagar Jaipur',
  'manicure pedicure and nail art in Jaipur',
  'women owned beauty salon in Malviya Nagar',
  'trusted hair and beauty salon in Jaipur since 2000',
  'haircut and styling salon in D-Block Malviya Nagar',
  'groom makeup and wedding packages in Jaipur',
  'body polishing and spa in Malviya Nagar Jaipur',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Salon Services & Experience
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient location: easy to spot at Crystal Court Mall, opposite GT Road next to Kanha in Kalyan Colony, D-Block, Malviya Nagar, Jaipur',
    must: /jaipur|malviya nagar|crystal court|gt road|kanha|kalyan colony|d-block|rajasthan|location|easy to find|mall|area/i,
  },
  haircuts_styling: {
    id: 'haircuts_styling',
    text: 'haircuts and styling: neat, flattering haircuts, blowouts, curly hair styling, braiding and clean cut-and-finish for women, men and kids',
    must: /haircut|hair cut|cut|styling|blowdry|blow dry|blowout|curly|braid|men|kids|shampoo|trim|hairstyle/i,
  },
  hair_treatments: {
    id: 'hair_treatments',
    text: "hair spa and advanced treatments: nourishing L'Oreal hair spa, keratin, hair botox, nanoplastia, smoothening and rebonding that leave hair soft, shiny and manageable",
    must: /spa|l'oreal|loreal|keratin|botox|nanoplastia|smooth|smoothening|rebonding|straightening|treatment|shiny|soft|frizz/i,
  },
  hair_coloring: {
    id: 'hair_coloring',
    text: 'hair coloring and highlights: natural-looking balayage, ombre, global hair color, highlights and grey coverage guided by a thoughtful colour consultation',
    must: /color|colour|balayage|ombre|highlight|highlights|shade|tone|grey|gray|consultation|hair color/i,
  },
  bridal_party_makeup: {
    id: 'bridal_party_makeup',
    text: 'bridal, party and groom makeup: flawless, long-lasting makeup for weddings, engagement, sangeet, haldi, party occasions and groom styling that looks graceful in person and photos',
    must: /makeup|make up|bridal|bride|party|engagement|sangeet|haldi|groom|wedding|eye makeup|glam|natural|flawless/i,
  },
  skin_facials_spa: {
    id: 'skin_facials_spa',
    text: 'facials, skin care and body spa: soothing facials, face massages, body polishing, body spa, skin peeling, waxing and threading that leave skin glowing and refreshed',
    must: /facial|skin|glow|face massage|massage|body spa|polishing|waxing|threading|peeling|relaxing|refresh/i,
  },
  nails_manipedi: {
    id: 'nails_manipedi',
    text: 'nails, manicure and pedicure: neat nail art, gel nails, acrylic nail extensions and relaxing manicure-pedicure or hands and feet treatments by skilled nail technicians',
    must: /nail|nails|gel|acrylic|extension|extensions|nail art|manicure|pedicure|hands|feet|technician|polish/i,
  },
  consultation_staff: {
    id: 'consultation_staff',
    text: 'friendly, attentive staff and free consultation: warm, polite stylists who listen carefully, suggest what suits your hair/skin type honestly and make you feel comfortable',
    must: /staff|stylist|team|friendly|attentive|polite|warm|listen|suggest|consult|consultation|comfortable|welcoming/i,
  },
  inclusive_ambiance: {
    id: 'inclusive_ambiance',
    text: 'welcoming women-owned salon atmosphere: a respectful, relaxing, LGBTQ+ friendly and kid-friendly space where everyone feels at ease',
    must: /welcoming|women-owned|ambiance|ambience|atmosphere|relaxing|comfortable|inclusive|friendly|kids|family|space/i,
  },
  legacy_25_years: {
    id: 'legacy_25_years',
    text: 'over 25 years of Jaipur salon legacy (since 2000): a long-standing, well-known Jaipur salon chain whose experienced stylists know their craft well',
    must: /25|2000|years|experience|experienced|legacy|old|known|trusted|trust|chain|reputation|jaipur/i,
  },
  booking_convenience: {
    id: 'booking_convenience',
    text: 'smooth appointment and value: easy booking, timely attention without long waits and worthwhile salon packages (do not mention exact rupee amounts)',
    must: /book|booking|appointment|time|timely|smooth|package|packages|value|worth|reasonable|fair|experience/i,
  },
  repeat: {
    id: 'repeat',
    text: 'regular Jaipur salon client: have been visiting Shades in Malviya Nagar for haircuts, facials and family occasions for years',
    must: /again|regular|always|often|years|repeat|family|favourite|favorite|recommend|every time/i,
  },
};

// Frontend shades-skin-hair-care/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Haircuts & Styling': {
    id: 'chip_haircut',
    text: 'flattering haircuts, blowdry styling, cut & finish and men/kids haircuts',
    must: /haircut|hair cut|cut|styling|blowdry|blow dry|blowout|hairstyle|trim|men|kids/i,
  },
  'Keratin, Botox & Hair Spa': {
    id: 'chip_treatments',
    text: "keratin, hair botox, nanoplastia, smoothening and nourishing L'Oreal hair spa",
    must: /keratin|botox|nanoplastia|smooth|smoothening|rebonding|straightening|spa|l'oreal|loreal|treatment/i,
  },
  'Hair Color & Balayage': {
    id: 'chip_color',
    text: 'hair coloring, highlights, balayage, ombre and helpful colour consultations',
    must: /color|colour|balayage|ombre|highlight|highlights|shade|grey|gray|consultation/i,
  },
  'Bridal & Party Makeup': {
    id: 'chip_makeup',
    text: 'bridal, party, engagement, sangeet, haldi, eye and groom makeup with wedding packages',
    must: /makeup|make up|bridal|bride|party|engagement|sangeet|haldi|groom|wedding|eye makeup/i,
  },
  'Facials & Skin Care': {
    id: 'chip_skin',
    text: 'relaxing facials, face massages, skin peeling, waxing and threading',
    must: /facial|skin|glow|face massage|waxing|threading|peeling|relaxing/i,
  },
  'Nail Art & Extensions': {
    id: 'chip_nails',
    text: 'gel nails, acrylic nails, nail extensions, nail art and manicure-pedicure',
    must: /nail|nails|gel|acrylic|extension|extensions|nail art|manicure|pedicure/i,
  },
  'Body Spa & Polishing': {
    id: 'chip_body_spa',
    text: 'soothing body spa, body polishing, head/oil massages and hands & feet treatments',
    must: /body spa|polishing|spa|massage|head massage|oil massage|hands|feet|relaxing/i,
  },
  'Friendly Staff': {
    id: 'chip_staff',
    text: 'friendly, attentive stylists and thoughtful consultations',
    must: /staff|stylist|team|friendly|attentive|polite|warm|consult|consultation|service/i,
  },
  '25+ Years Legacy': {
    id: 'chip_legacy',
    text: 'long-standing women-owned Jaipur salon chain trusted since 2000',
    must: /25|2000|years|experience|experienced|legacy|women-owned|trust|trusted|jaipur/i,
  },
  'Malviya Nagar Jaipur': {
    id: 'chip_location',
    text: 'conveniently located at Crystal Court Mall near GT Road & Kanha in Malviya Nagar, Jaipur',
    must: /jaipur|malviya nagar|crystal court|gt road|kanha|kalyan colony|d-block|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'haircuts_styling', 'hair_treatments', 'hair_coloring',
  'bridal_party_makeup', 'skin_facials_spa', 'nails_manipedi',
  'consultation_staff', 'inclusive_ambiance', 'legacy_25_years',
  'booking_convenience', 'repeat',
];

// Socio-Economic Class Matrix (Jaipur / Malviya Nagar client diversity)
const PERSONAS = [
  { id: 'jaipur_bride', cls: 'upper', text: 'a bride or wedding family member in Jaipur who booked bridal, haldi, sangeet or party makeup and wedding packages here, warm, glowing and appreciative tone' },
  { id: 'hair_treatment_client', cls: 'upper', text: 'a woman from Malviya Nagar who got balayage highlights, keratin, hair botox or nanoplastia done, impressed by the smooth finish and consultation' },
  { id: 'regular_facial_guest', cls: 'middle', text: 'a homemaker or working woman visiting Crystal Court Mall for a relaxing facial, L’Oreal hair spa and manicure-pedicure, calm and genuinely pleased' },
  { id: 'nail_lover', cls: 'upper', text: 'a college student or young professional in Jaipur who came for gel/acrylic nail extensions and nail art before an event, upbeat and clear tone' },
  { id: 'local_malviya', cls: 'mass', text: 'a local resident from Malviya Nagar Jaipur, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'family_kids_men', cls: 'middle', text: 'a family visitor who came for a men’s or kids’ haircut and head massage, pleased by the welcoming, kid-friendly vibe' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense salon client, few words, says only what stood out about the haircut or service' },
  { id: 'longtime_client', cls: 'middle', text: 'a loyal Jaipur client who has trusted Shades since its early years for consistent hair and skin care, grounded and warm tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like haircut, facial, makeup, keratin, hair spa, nails, staff',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the service you came in for (haircut, keratin/botox, balayage, bridal/party makeup, facial or nail extensions)',
  'start with visiting Shades at Crystal Court Mall in Malviya Nagar, Jaipur',
  'start with how friendly and attentive the stylists were during your consultation',
  'start with how relaxing the facial, hair spa or body polishing session felt',
  'start with getting ready for a wedding, sangeet, haldi or party occasion',
  'start in the middle of a thought, casually',
  'start with how neat and natural the final hair or makeup look turned out',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how the stylist listened carefully during the consultation and suggested a haircut or hair colour shade that actually suited your face',
  'highlight how silky and frizz-free your hair felt after the L’Oreal hair spa, keratin, hair botox or nanoplastia treatment',
  'describe how natural, comfortable and long-lasting the bridal, sangeet, haldi or party makeup stayed through the entire function',
  'talk about how soothing the facial, face massage, manicure-pedicure or body spa felt in their welcoming Malviya Nagar lounge',
  'mention the clean finishing on gel/acrylic nail extensions and nail art done by their nail technician',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the salon team',
  'end by saying you would recommend Shades Skin & Hair Care to friends in Jaipur',
  'end by saying you will definitely book your next salon appointment here',
  'end with a short plain remark about walking out feeling refreshed and confident',
  'end with one line about it being a dependable beauty salon in Malviya Nagar',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You went in for a haircut, blowdry and L’Oreal hair spa.',
  'You got balayage highlights and a keratin / hair botox treatment done.',
  'You booked bridal / party / sangeet makeup for a family wedding.',
  'You visited for a relaxing facial, manicure-pedicure and waxing.',
  'You got gel nail extensions and nail art done before an occasion.',
];

// 2 crisp tone samples per language (input tokens bachane ke liye concise rakha hai)
const EXAMPLES = {
  ENGLISH: [
    'Visited Shades at Crystal Court Mall in Malviya Nagar for a haircut and L’Oreal hair spa, the stylist listened patiently during consultation and the blowdry finish looked super fresh.',
    'Got my sangeet makeup and gel nail extensions done here, natural long-lasting look, very warm staff and relaxing salon vibe in Jaipur',
  ],
  HINGLISH: [
    'malviya nagar crystal court mall me haircut aur keratin treatment karwaya tha, stylist ne achhe se consult kiya aur baal kaafi soft aur shiny ho gaye.',
    'relaxing facial aur nail extensions dono bahut neatly kiye, staff kaafi friendly aur attentive hai',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo chips chune unhe random order me shuffle karke lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 3);
  return shuffle(valid).map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'baal', 'shaadi', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'shades', 'skin', 'hair', 'care', 'malviya', 'nagar', 'jaipur', 'rajasthan',
  'crystal', 'court', 'mall', 'salon', 'beauty', 'parlour', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasServiceChip = chips.some((c) =>
    ['chip_haircut', 'chip_treatments', 'chip_color', 'chip_makeup', 'chip_skin', 'chip_nails', 'chip_body_spa'].includes(c.id)
  );
  const picked = !hasServiceChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = chips.length >= 3 ? 4 : 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = chips.slice(1);

  let bonusTopic = null;
  if (!extraChips.length && length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real salon clients typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Jaipur / Rajasthan client on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Salon/hair/makeup/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full salon name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human salon client praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other salon names, no exact rupee service prices or package charges, no fake discount percentages, no invented stylist names.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 8 : 16);
    const minAllowed = Math.floor(length.min * (strict ? 0.72 : 0.60));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
