/**
 * Recognises the everyday problems people bring most often and builds their answer (content in
 * everydayContent.ts). It reads only the citizen's own words, in Bangla, Banglish or English, never a retrieval hit.
 *
 * RULES is ordered: the first rule that matches wins, so a narrower problem stands above a wider one ("my husband
 * married again" above "my husband does not pay"). A rule either names an EVERYDAY entry or returns a `hint`: a
 * problem that already has its own template in workflow.ts, whose wording net this one only widens.
 */
import { lexiconConcepts } from './queryLexicon';
import { nationalLegalAid, difeOffice, policeGdOffice, dncrpOffice, womenChildHelpline } from '../data/offices';
import { provisions, type Provision } from '../data/legal';
import type { AnswerRequest, AnswerResult, DraftOffer, ExecutionMode, FactValue } from '../types/contracts';
import { isGeneralOrIrrelevantQuery } from './followup';
import { classifyEveryday } from './everydayClassifier';
import { EVERYDAY, type EverydayAnswer, type EverydayDraft, type Office } from './everydayContent';

export type EverydayHint = 'street_harassment' | 'office_harassment' | 'blackmail' | 'mfs' | 'snatching' | 'eviction' | 'rent_advance' | 'arrest' | 'family_violence' | 'wages' | 'termination';
export type EverydayMatch = { id: string } | { hint: EverydayHint } | null;

// Bangla letters come composed and decomposed: patterns and text are both NFC. `bn` alternatives match anywhere,
// `la` (Latin) ones need word boundaries ("bou" is inside "about").
// ‹word› in `bn` is a whole Bangla word ("কল" is inside "নকল", "বস" inside "দিবস").
const re = (la: string, bn = '') =>
  new RegExp(
    [la && `\\b(?:${la})\\b`, bn.replace(/‹/g, '(?<![\\u0980-\\u09FF])(?:').replace(/›/g, ')(?![\\u0980-\\u09FF])')].filter(Boolean).join('|').normalize('NFC'),
    'iu'
  );

const C = {
  husband: re("husband(?:'s|s)?|hubby|(?:shami|swami|sami|shwami)(?:r|ke|er)?|jamai(?:er)?", 'স্বামী|জামাই'),
  wife: re("wife(?:'s)?|(?:bou|bow|stri|istri|bibi)(?:r|er|ke)?", 'স্ত্রী|বউ|বৌ|বিবি'),
  brother: re("brothers?(?:'s)?|(?:bhai|vai)(?:ra|era|der|yera)?|bhaiyera|vaiyera", 'ভাই'),
  sister: re("sisters?(?:'s)?|bon(?:er|der|ke|ra)?|daughters?|meye(?:der|ra|ke)?", 'বোন|মেয়ে'),
  parent: re("father(?:'s)?|mother(?:'s)?|parents?(?:'s|')?|dad(?:'s)?|mom|baba(?:r|ke)?|bap(?:er)?|ma(?:yer)?|abba(?:r)?|amma(?:r)?|poitrik|paitrik|ancestral", 'বাবা|পিতা|বাপ|আব্বা|মায়ের|আম্মা|পৈতৃক|পৈত্রিক'),
  child: re("child(?:ren)?|kids?|baby|bacch?a(?:r|ke|der)?|bachha(?:r|ke)?|shontan(?:er|ke)?|sontan(?:er|ke)?", 'বাচ্চা|সন্তান|শিশু|ছেলেমেয়ে'),
  land: re('land|plot|property|properties|jomi(?:r|n|ta|te)?|jaiga|jayga|jaygar|vita|bhita|sompotti|shompotti|sompod', 'জমি|সম্পত্তি|ভিটা|জায়গা|প্লট'),
  share: re('share|inherit(?:ance|s|ed)?|vag|bhag|ongsho|hissa|warish|oarish|paona', '(?<![\\u0980-\\u09FF])ভাগ|অংশ|হিস্যা|ওয়ারিশ|উত্তরাধিকার'),
  notGive: re(
    "(?:dey|dei|dicche|dicchey|dicce|ditese|ditase|den|dibe|dise|dilo|dite\\s+chay|dite\\s+chacche|dichchhe|dichhe)\\s*(?:na|nai|ni)|dicchena|dichena|deyna|deynai|deyni|pacchi\\s*na|pai\\s*na|pai\\s*nai|paini|painai|refus\\w*|won'?t|will\\s+not|not\\s+(?:been\\s+)?(?:giv\\w*|pay\\w*|paid|return\\w*|deliver\\w*|hand\\w*|let\\w*)|(?:doesn'?t|does\\s+not|didn'?t|did\\s+not|hasn'?t|haven'?t|has\\s+not|never)\\s+(?:\\w+\\s+)?(?:give|gave|given|pay|paid|return|returned|deliver|delivered|send|sent|came|arrived?|received?|support|hand)|unpaid|den(?:y|ying|ied)|depriv\\w*|stopped\\s+(?:paying|giving)|without\\s+paying|withh\\w+",
    '(?:দেয়|দিচ্ছে|দিচ্ছেন|দেন|দেননি|দিতে\\s*চায়|দিতে\\s*চাচ্ছে|দিতে\\s*রাজি|দিল|দিবে|দেবে)\\s*(?:না|নাই|নি)|দেয়নি|দেয়নাই|দিচ্ছেনা|দেয়না|পাচ্ছি\\s*না|পাইনি|পাই\\s*(?:নি|নাই)|পাঠায়নি|পাঠাচ্ছে\\s*না|আসেনি|বঞ্চিত|অস্বীকার|ঘোরাচ্ছে|ঘুরাচ্ছে|টালবাহানা'
  ),
  takeMoney: re('money|taka|tk|cash|lakh|lac|crore|savings|payment|paid|fees?', 'টাকা|লাখ|লক্ষ|হাজার|অর্থ'),
  marry: re('marr(?:y|ied|iage|ying|ies)|wedding|wed|remarr\\w*|biye|bie|bia|biya', 'বিয়ে|বিয়া|বিবাহ'),
  divorce: re('divorc\\w*|talaq|talak|talaak|khula|separation', 'তালাক|ডিভোর্স|বিচ্ছেদ|খোলা\\s*তালাক'),
  dower: re('dower|mahr|mohr|mehr|denmohor(?:er)?|denmohar(?:er)?|den\\s*mohor(?:er)?|mohorana|moharana|kabin(?:er)?\\s*(?:er\\s*)?taka', 'দেনমোহর|মোহরানা|মোহর|কাবিনের\\s*টাকা'),
  threat: re("threat\\w*|humki|humkii|hu?mki\\s*dey|voy\\s*dekha\\w*|bhoy\\s*dekha\\w*|mere\\s*fel(?:b\\w*|te)|khun\\s*kor\\w*|kill\\s+(?:me|us|him|her)|(?:pa|hat|matha|haddi|thang)\\s*(?:venge|bhenge|vange|kete|vangbe)\\s*(?:di\\w*|fel\\w*)?|dekhe\\s*(?:nibe|nebo|nibo)|marbe|marbo|jaane?\\s*marbe|guli\\s*kor\\w*|harm\\s+(?:me|us|my)|will\\s+(?:beat|hurt|kill|attack)", 'হুমকি|ভয়\\s*দেখা|মেরে\\s*ফেল|খুন\\s*কর|প্রাণনাশ|জানে\\s*মার|(?:হাত|পা|মাথা|হাড়)\\s*(?:ভেঙে|ভেঙ্গে|কেটে|ভাঙ)|দেখে\\s*নে|মারবে|মারার\\s*(?:কথা|ভয়)|খুন|গুলি\\s*কর|শেষ\\s*করে\\s*দেবে'),
  phone: re('phones?|calls?|calling|called|sms|texts?|texting|numbers?|whatsapp|imo|mobile(?:\\s*e)?|fone', 'ফোন|‹কল|কলে|কলের›|নম্বর|নাম্বার|এসএমএস|হোয়াটসঅ্যাপ|ইমো'),
  message: re('messag\\w*|sms|texts?|texting|inbox\\w*|dms?|messenger|msg|msgs|messege|massage', 'মেসেজ|ম্যাসেজ|এসএমএস|ইনবক্স|মেসেঞ্জার|খুদে\\s*বার্তা|টেক্সট'),
  again: re("again\\s+and\\s+again|repeated\\w*|constantly|keeps?|every\\s+(?:day|night)|all\\s+(?:day|night)|bar\\s*bar|barbar|bare\\s*bare|protidin|prottek\\s*din|roj|raat\\s*din|unwanted|too\\s+many|non\\s*stop|block\\s*kor\\w*|(?:after|even\\s+after)\\s+block\\w*|raat\\s*e|raate|rat\\s*e|rate|notun\\s*(?:number|sim|id)|different\\s+numbers?|won'?t\\s+stop|does\\s*n[o']t\\s+stop|thame\\s*na|bondho\\s*kore\\s*na", 'বারবার|বার\\s*বার|বারে\\s*বারে|প্রতিদিন|রোজ|দিনরাত|সারাদিন|রাতবিরাতে|অনবরত|একের\\s*পর\\s*এক|ব্লক|নতুন\\s*(?:নাম্বার|নম্বর|আইডি)|রাতে|মাঝরাতে|থামছে\\s*না|থামে\\s*না'),
  annoy: re('disturb\\w*|annoy\\w*|bother\\w*|harass\\w*|birokto|birokt|biroktto|jalato\\w*|jala\\w*|pester\\w*|stalk\\w*|joalatan|jalatan', 'বিরক্ত|জ্বালা|হয়রানি|উত্ত্যক্ত|উত্যক্ত|যন্ত্রণা\\s*দ|ডিস্টার্ব'),
  abuse: re('insult\\w*|abus(?:e|es|ed|ing|ive)|swear\\w*|curs(?:e|es|ing)|bad\\s+(?:words|language)|gali|galagali|gala\\s*gali|galigalaj|gal\\s*mond|opoman|baje\\s*kotha|(?:baje|kharap|nongra|osleel|oslil)\\s*(?:kotha|msg|message|messege|text|chobi|bhasha|vasha)\\w*|dirty\\s+\\w+|obscene|vulgar', 'গালি|গালাগাল|গালমন্দ|অপমান|অশ্রাব্য|বাজে\\s*কথা|(?:বাজে|খারাপ|নোংরা|অশ্লীল)\\s*(?:কথা|মেসেজ|ম্যাসেজ|ভাষা)|অশ্লীল'),
  police: re('police|thana(?:y|te|r)?|station|oc|officer\\s+in\\s+charge|pulish|polish', 'পুলিশ|থানা|ওসি'),
  online: re('online|facebook|fb|page|website|app|instagram|daraz|e-?commerce|live|internet|order(?:ed|s)?|courier|delivery', 'অনলাইন|ফেসবুক|পেজ|পেইজ|ওয়েবসাইট|অ্যাপ|এ্যাপ|ইন্টারনেট|অর্ডার|কুরিয়ার|ডেলিভারি'),
  neighbour: re("neighbou?rs?(?:'s)?|protibeshi(?:ra|r)?|protibesi|pasher\\s*(?:bari|basa|jomi)\\w*|next\\s+door", 'প্রতিবেশী|পাশের\\s*(?:বাড়ি|বাসা|জমি|ফ্ল্যাট)|পাড়া'),
  landlord: re("landlords?(?:'s)?|landlady|house\\s*owner|bariwala|bariwalar|barioala|bariola|bariwalla|bari\\s*wala|tenants?|rent(?:al|ed)?|vara|bhara|varatia|(?:bari|basa|flat)r?\\s*malik\\w*|basa\\s*(?:charsi|chere|charar)|(?:left|leave|leaving|vacated)\\s+(?:the\\s+)?(?:flat|house)", 'বাড়িওয়ালা|বাড়িওয়ালী|বাড়ির\\s*মালিক|বাসার\\s*মালিক|ভাড়া|ভাড়াটিয়া|ভাড়াটে|বাসা\\s*(?:ছেড়ে|ছাড়)|ফ্ল্যাটের\\s*মালিক'),
  work: re('jobs?|work(?:s|ing|er|ers|place)?|office|offc|boss|manager|supervisor|colleagues?|employer|company|factory|garments?|chakri(?:r|te)?|chakuri|malik|salary|wages?|beton|betan', 'চাকরি|চাকুরি|চাকরী|অফিস|কর্মস্থল|‹বস|বসের›|ম্যানেজার|সুপারভাইজার|সহকর্মী|কারখানা|ফ্যাক্টরি|গার্মেন্ট|কোম্পানি|বেতন|মজুরি|মালিক'),
  lie: re("fals(?:e|ely)|fake|fabricat\\w*|lies?|lying|rumou?rs?|mittha|mithya|mithha|miththa|bogus|not\\s+true", 'মিথ্যা|মিথ্যে|বানোয়াট|ভুয়া|গুজব|সাজানো'),
  case_: re('case|cases|mamla(?:y|r|ta)?|fir|charge[ds]?|lawsuit|sued', 'মামলা|‹কেস›|এজাহার'),
  cheat: re('cheat\\w*|scam\\w*|fraud\\w*|deceiv\\w*|dup(?:e|ed)|swindl\\w*|ran\\s+away|run\\s+away|disappear\\w*|vanish\\w*|fled|protarona|protarok|thok(?:aise|iyeche|aiche|ailo|ano)|palaise|palaiche|paliye\\s*(?:gese|geche)|mere\\s*(?:dise|diyeche|diche)|gayeb|ghayeb|blocked|took\\s+(?:all\\s+)?(?:my|our|the)\\s+money|atmosat|embezzl\\w*|sob\\s*(?:gese|geche|ses|shesh)|taka\\s*(?:mar(?:e|se|che)?|khay(?:e)?|kheye\\w*|khaise)|(?:app|site|office)\\s*(?:bondho|off|closed?)|phone\\s*(?:dhore|dore|receive\\s*kore)\\s*na|(?:number|phone)\\s*(?:bondho|off)|lost\\s+(?:all\\s+)?(?:my\\s+)?(?:money|everything|savings)|took\\s+(?:my\\s+|our\\s+)?(?:\\w+\\s+){0,3}(?:money|taka|lakh)|niye\\s*(?:nise|niyeche|gese|geche)', 'প্রতার|ঠকি|ঠকা|ঠগ|পালিয়ে|পালিয়ে|উধাও|মেরে\\s*দি|মেরে\\s*দেয়|আত্মসাৎ|আত্মসাত|লাপাত্তা|ব্লক\\s*কর|গায়েব|ফোন\\s*(?:ধরে|ধরছে|রিসিভ\\s*করে)\\s*না|নিয়ে\\s*(?:চলে\\s*গে|ভেগে)|বন্ধ\\s*করে\\s*দি|(?:টাকা|সব)\\s*(?:খেয়ে|শেষ|গেছে|গেল)|(?:কাছ\\s*থেকে|থেকে)[^।?!]{0,30}নি(?:য়ে|ছে|ল)|নিয়েছে|ঠকে'),
  hindu: re('hindus?|sonaton|sanatan', 'হিন্দু|সনাতন'),
  died: re('died|dead|death|passed\\s+away|deceased|widow(?:ed)?|bidhoba|mara\\s*(?:gese|gesen|geche|gechen|jawar|gele|jaoar)|mrittu|mrityu', 'মারা\\s*(?:গে|যা)|মৃত|বিধবা|ইন্তেকাল'),
  throwOut: re('threw|throw\\w*|thrown|kick\\w*|drove|driven|evict\\w*|ber\\s*kore\\s*(?:di\\w*|day)|tariye\\s*di\\w*', 'বের\\s*করে\\s*দি|তাড়িয়ে\\s*দি|ঢুকতে\\s*দ|থাকতে\\s*দ'),
  photo: re('photos?|pictures?|pics?|images?|videos?|nudes?|chobi(?:r)?|chhobi|vdo', 'ছবি|ভিডিও'),
};
type Concept = keyof typeof C;

const X = {
  rape: re('rap(?:e|ed|ist|ing)|dhorshon\\w*|dhorsito|dhorshito|dorshon|gang\\s*rape|jor\\s*kore[^.?!]{0,40}(?:kharap\\s*ka(?:a)?j|sohobas|sex|somporko)|forced\\s+(?:me|her)\\s+(?:to\\s+have\\s+|into\\s+)?sex|sexual(?:ly)?\\s+(?:assault\\w*|violat\\w*)|(?:shorbonash|sorbonash|izzot|ijjot)\\s*(?:kor\\w*|nosto|loot\\w*|nise|niyeche)', 'ধর্ষণ|ধর্ষিত|বলাৎকার|জোর\\s*করে[^।?!]{0,40}(?:খারাপ\\s*কাজ|সহবাস|শারীরিক\\s*সম্পর্ক)|সর্বনাশ\\s*কর|ইজ্জত\\s*(?:নষ্ট|নি|লুট)'),
  missing: re("missing|nikhoj|nikhonj|nikoj|khuje\\s*pa(?:cchi|i|cche)\\s*na|khuje\\s*pawa\\s*ja(?:cche|y)\\s*na|(?:did\\s+not|didn'?t|hasn'?t|has\\s+not|never)\\s+(?:come|came|return\\w*)\\s*(?:back\\s*)?home|bari\\s*fere\\s*nai|basay\\s*fere\\s*nai|(?:fere|fire|phire|feren)\\s*(?:nai|ni|na)|fire\\s*as(?:e|eni)\\s*(?:nai|na|ni)|(?:ber|bair)\\s*ho(?:ye|iya)[^.?!]{0,30}(?:nai|asheni|fereni)|can'?t\\s+find\\s+(?:my|our|him|her)\\s*(?:son|daughter|brother|sister|father|mother|child|husband|wife)?|not\\s+(?:come|returned)\\s+(?:back\\s*)?(?:home)?", 'নিখোঁজ|খুঁজে\\s*পাচ্ছি\\s*না|খুঁজে\\s*পাওয়া\\s*যাচ্ছে\\s*না|খোঁজ\\s*(?:পাচ্ছি|পাই|মিলছে)\\s*না|বাড়ি\\s*ফেরেনি|বাসায়\\s*ফেরেনি|ফিরে\\s*আসেনি|ফেরেনি|ফিরেনি|ফেরে\\s*নাই|ফিরে\\s*(?:আসেনি|নাই)|আর\\s*আসেনি'),
  person: re("sons?|daughters?|brothers?|sisters?|father|mother|husband|wife|child|kid|friend|uncle|aunt|cousin|nephew|niece|grand\\w+|girl|boy|person|chele|meye|bhai|vai|bon|baba|ma|abba|amma|bou|stri|shami|chacha|mama|dada|nana|bondhu|bhagne|bhatija", 'ছেলে|মেয়ে|ভাই|বোন|বাবা|‹মা›|আব্বা|আম্মা|স্বামী|স্ত্রী|বউ|বাচ্চা|শিশু|বন্ধু|চাচা|মামা|দাদ|নান|ভাগ্নে|ভাতিজা|লোক'),
  years: re('\\d+\\s*(?:years?|yrs?|bochor|bochhor|bosor|bochorer)|years?|bochor|bosor|bochhor|onek\\s*din|long\\s+time', 'বছর|অনেক\\s*দিন'),
  noContact: re("missing|nikhoj|nikhonj|khoj\\s*(?:khobor\\s*)?(?:ney|nei|nay|nen|rakhe)?\\s*(?:na|nai)|jogajog\\s*(?:kore|rakhe|nai|nei)\\s*(?:na)?|no\\s+(?:contact|news|trace)|abandon\\w*|desert\\w*|left\\s+(?:me|us)|disappear\\w*|chere\\s*(?:chole\\s*)?(?:gese|geche|giyeche)|bidesh\\s*(?:giye|gese|theke)[^.?!]{0,40}(?:khoj|jogajog|taka)|no\\s+idea\\s+where|where\\s+he\\s+is|kothay\\s*(?:ase|ache)\\s*jani\\s*na", 'নিখোঁজ|খোঁজ\\s*(?:খবর\\s*)?(?:নেয়|নেন|নেই|নাই|রাখে|নিচ্ছে|মেলে|পাই)|যোগাযোগ\\s*(?:করে|রাখে|নেই|নাই)|ছেড়ে\\s*(?:চলে\\s*)?গে|ফেলে\\s*(?:চলে\\s*)?গে|লাপাত্তা|কোথায়\\s*(?:আছে|আছেন)\\s*জানি\\s*না|সংসার\\s*করে\\s*না'),
  refuseTake: re("refus\\w*|won'?t|will\\s+not|not\\s+(?:taking|accept\\w*|record\\w*|register\\w*)|didn'?t\\s+(?:take|accept)|(?:nite|nithe)\\s*(?:chay|chae|chai|chacche)\\s*na|(?:ney|nei|nicche|nichhe|nilo|nibe|nitese|nay)\\s*(?:na|nai|ni)|nicchena|ferot\\s*(?:dise|diyeche|pathaise)|firiye\\s*(?:dise|diyeche|dicche)|turned\\s+(?:me|us)\\s+away|(?:mamla|gd|case|ovijog)\\s*(?:hobe|neya\\s*jabe|newa\\s*jabe|nibe|nebe)\\s*na|ghur(?:ay|acche|aitese|ache)|bole\\s*(?:pore|kal)\\s*(?:asen|asbe\\w*)|taka\\s*chay|(?:settle|compromise|apos)", 'নিচ্ছে\\s*না|নেয়\\s*না|নেয়নি|নিতে\\s*চা(?:য়|চ্ছে|ইছে)\\s*না|নেয়\\s*নাই|নিল\\s*না|নেবে\\s*না|নিচ্ছেন\\s*না|নেননি|নিতে\\s*রাজি|ফিরিয়ে\\s*দি|গ্রহণ\\s*কর(?:ছে|েনি)|নেওয়া\\s*(?:যাবে|হবে)\\s*না|নেবেন?\\s*না|নেয়া\\s*(?:যাবে|হবে)\\s*না|ঘোরাচ্ছে|ঘুরাচ্ছে|আমলে\\s*(?:নেয়|নিচ্ছে)|আপস\\s*কর'),
  record: re('gd|general\\s+diary|complaints?|case|mamla|fir|ovijog|obhijog|report|diary', 'জিডি|ডায়েরি|মামলা|অভিযোগ|এজাহার'),
  arrested: re("arrest\\w*|(?:police|pulish)[^.?!]{0,40}(?:dhore|tule|took|taken|picked\\s+up|detain\\w*|atok)|detain\\w*|warrant\\s*(?:chara|charai|chhara)|without\\s+(?:a\\s+)?warrant|(?:police|pulish|rab|db)[^.?!]{0,50}(?:atk(?:e|iye|aise|ay|aiya)\\w*|niye\\s*(?:gese|geche)|remand)|thana(?:y|te)?\\s*(?:atk\\w*|dhore\\s*rak\\w*)|(?:in|taken\\s+into)\\s+(?:police\\s+)?custody", 'গ্রেফতার|গ্রেপ্তার|আটক\\s*কর|(?:পুলিশ|ডিবি|র‍্যাব|র্যাব)[^।?!]{0,40}(?:ধরে|তুলে)\\s*নি|(?:পুলিশ|থানায়|ডিবি)[^।?!]{0,50}(?:আটকে|আটকিয়ে|বসিয়ে|নিয়ে\\s*গে)|হাজতে'),
  under18: re("child\\s*marriage|under\\s*-?\\s*age[ds]?|minor|ballo\\s*(?:biye|bibaho)|balyo\\s*bibaho|under\\s*18|(?:9|1[0-7])\\s*(?:-?\\s*years?(?:-|\\s)*old|yrs?|bochor(?:er)?|bosor(?:er)?)|(?:age|aged|boyosh|boyos|bois)\\s*(?:is\\s*)?(?:9|1[0-7])|class\\s*(?:five|six|seven|eight|nine|ten|[5-9]|10)", '(?<!\\d)(?:৯|১[০-৭]|1[0-7])\\s*(?:বছর|বৎসর)|বয়স\\s*(?:মাত্র\\s*)?(?:৯|১[০-৭]|1[0-7])|বাল্য\\s*বিবাহ|বাল্যবিবাহ|বাল্যবিয়ে|বাল্য\\s*বিয়ে|নাবালিকা|নাবালক|অপ্রাপ্ত\\s*বয়স্ক|বয়স\\s*কম|ক্লাস\\s*(?:ফাইভ|সিক্স|সেভেন|এইট|নাইন|টেন)|(?:পঞ্চম|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম)\\s*শ্রেণি'),
  selfMarried: re("palaiya\\s*biye|paliye\\s*(?:giye\\s*)?biye|love\\s*marriage|court\\s*marriage|elop\\w*|nijera\\s*biye|nijer\\s*(?:iccha|pochondo|ichchha)\\w*\\s*(?:te\\s*|e\\s*|moto\\s*)?biye|prem\\s*kore\\s*biye|(?:we|i)\\s+(?:got\\s+)?married|against\\s+(?:our|my|the|their)\\s+famil\\w*|biye\\s*kor(?:si|echi|chi|lam)", 'পালিয়ে\\s*(?:গিয়ে\\s*)?বিয়ে|প্রেম\\s*করে\\s*বিয়ে|প্রেমের\\s*বিয়ে|নিজের\\s*(?:ইচ্ছায়|পছন্দে|পছন্দমতো|ইচ্ছামতো)\\s*বিয়ে|নিজেরা\\s*বিয়ে|কোর্ট\\s*ম্যারেজ|লাভ\\s*ম্যারেজ|বিয়ে\\s*কর(?:েছি|ছি|লাম|ায়)|পরিবারের\\s*অমতে'),
  family: re('famil(?:y|ies)|parents|father|brothers?|poribar(?:er)?|baba|bhai|vai|in-?laws|relatives', 'পরিবার|বাবা|ভাই|আত্মীয়|শ্বশুর|বাড়ির\\s*লোক'),
  again2: re('second\\s+(?:wife|marriage)|another\\s+(?:wife|woman|marriage)|abar\\s*(?:ekta\\s*)?(?:biye|bia|bie)|arekta\\s*(?:biye|bia|bie)|ditio\\s*(?:biye|bibaho)|ditiyo\\s*(?:biye|bibaho)|dui\\s*(?:ta\\s*)?(?:biye|bou)|(?:2nd|2|dui)\\s*(?:nombor\\s*)?(?:biye|bou|wife|marriage)|remarr\\w*|married\\s+(?:again|a\\s+second|someone\\s+else|another)|polygam\\w*|notun\\s*(?:biye|bou)|(?:gopone|lukiye)\\s*biye|(?:arekta|notun|ditio|dui\\s*nombor)\\s*(?:bou|stri|wife|biye)|(?:bou|stri|wife)\\s*an(?:se|che|eche|iyeche)|(?:kept|has|brought|took)\\s+(?:a\\s+)?(?:second|another|new)\\s+wife', 'দ্বিতীয়\\s*(?:বিয়ে|বিবাহ|স্ত্রী)|আরেকটা\\s*(?:বিয়ে|বউ)|আরেকটি\\s*বিয়ে|আবার\\s*বিয়ে|আরেক\\s*বিয়ে|আরো\\s*একটা\\s*বিয়ে|আরও\\s*একটা\\s*বিয়ে|নতুন\\s*(?:বিয়ে|বউ)|(?:গোপনে|লুকিয়ে)\\s*বিয়ে|বহুবিবাহ|দুই\\s*বিয়ে|২য়\\s*বিয়ে|(?:আরেকটা|আরেকজন|নতুন)\\s*(?:বউ|স্ত্রী)|বউ\\s*এনেছে'),
  verbal: re('verbal\\w*|orally|oral|rag(?:er)?\\s*(?:er\\s*)?matha\\w*|rage|rege|mukhe|(?:three|3|tin)\\s*(?:bar\\s*)?(?:talaq|talak|times)|in\\s+anger|angry|sms|message|whatsapp|phone\\s*e|valid|hoye\\s*(?:jay|gese|gelo|geche)|hoise|hobe\\s*ki|notice|procedure|process|niyom|how\\s+(?:does|long)|koto\\s*din', 'মুখে|রাগের\\s*মাথায়|রাগ\\s*করে|তিন\\s*(?:বার\\s*)?তালাক|মেসেজে|ফোনে|হয়ে\\s*(?:যায়|গেছে|গেল)|কার্যকর|বৈধ|নোটিশ|নিয়ম|পদ্ধতি|কত\\s*দিন'),
  wifeSide: re("(?:i|wife|woman|women|she)\\s+(?:\\w+\\s+){0,4}divorce\\s+(?:\\w+\\s+)?(?:my\\s+|her\\s+|the\\s+)?husband|divorce\\s+(?:my|her)\\s+husband|(?:stri|bou|meye|wife|mohila)(?:ra)?\\s*(?:ki\\s*|ki\\s*vabe\\s*|kivabe\\s*|kemne\\s*)?(?:nije\\s*)?(?:shami|swami|sami)?\\s*(?:ke)?\\s*(?:talaq|talak|divorce)|(?:shami|swami|sami|husband)\\s*(?:ke|re)\\s*(?:\\w+\\s*){0,2}(?:talaq|talak|divorce)|khula|(?:talaq|talak|divorce)\\s*(?:nite|chai\\s*shami)", 'স্বামী(?:কে|রে)\\s*(?:কীভাবে\\s*|কিভাবে\\s*|আমি\\s*)?(?:তালাক|ডিভোর্স)|(?:স্ত্রী|মেয়েরা|বউ|মহিলারা|নারী)\\s*(?:কি\\s*|কীভাবে\\s*|কিভাবে\\s*|নিজে\\s*)*(?:স্বামীকে\\s*)?(?:তালাক|ডিভোর্স)\\s*দি|খুলা|খোলা\\s*তালাক|স্বামীর\\s*(?:সাথে|সঙ্গে|কাছ\\s*থেকে|থেকে)[^।?!]{0,40}(?:তালাক|ডিভোর্স|বিচ্ছেদ)|সংসার\\s*করতে\\s*চাই\\s*না'),
  custody: re("custody|guardian\\w*|(?:kar|kader)\\s*kache\\s*thak\\w*|hefajot|hefazot|(?:took|taken|keeping|keeps|kept|snatched)\\s+(?:my|our|the)\\s+(?:child\\w*|kids?|son|daughter|baby)|(?:not|won'?t|doesn'?t|never|refuses?\\s+to)\\s+let\\w*\\s+(?:me|us)\\s+(?:see|meet)|(?:bacch?a|bachha|chele|meye|sontan|shontan)(?:ke|r|der)?\\s*(?:\\w+\\s+){0,4}(?:niye\\s*(?:gese|geche|geche)|dekhte\\s*dey\\s*na|atke\\s*rakh\\w*|kache\\s*rakh\\w*)", 'হেফাজত|অভিভাবকত্ব|কাস্টডি|(?:কার|কাদের|আমার)\\s*কাছে\\s*(?:থাক|রাখ)|(?:বাচ্চা|সন্তান|ছেলে|মেয়ে)[^।?!]{0,30}(?:নিয়ে\\s*(?:গে|চলে)|দেখতে(?:ও)?\\s*দ|দেখা\\s*করতে\\s*দ|আটকে\\s*রাখ|কে\\s*পাবে)'),
  upkeep: re('maintenance|khoroch|khoroc|khorposh|khorpos|vat\\s*kapor|bhat\\s*kapor|voron\\s*poshon|voronposhon|bhoron\\s*poshon|expenses?|support\\w*|financial\\w*|songsar\\s*(?:er\\s*)?khoroch|(?:for|pay\\s+for)\\s+(?:me|us|food|school)|upkeep|hat\\s*khoroch|taka\\s*(?:poysha|poisha)?\\s*(?:dey|pathay|dicche)\\s*(?:na|nai)|bazar\\s*(?:kore|khoroch)|khoroch\\s*dey\\s*na', 'খরচ|ভরণ\\s*-?\\s*পোষণ|ভরণপোষণ|খোরপোষ|খোরপোশ|ভাত\\s*-?\\s*কাপড়|সংসার\\s*চাল|টাকা\\s*(?:পয়সা\\s*)?(?:দেয়|দেন|পাঠায়|দিচ্ছে)\\s*(?:না|নাই)|বাজার\\s*করে\\s*না|খাওয়া\\s*-?\\s*পরা'),
  inlaws: re("in-?laws?|(?:shoshur|sosur|shosur)\\s*(?:bari|barir)?|(?:his|husband'?s)\\s+famil\\w+|devor|debor|shashuri", 'শ্বশুর|শাশুড়ি|দেবর|ভাসুর|ননদ'),
  grandpa: re("grand\\s*-?\\s*(?:father|mother|parents?|pa)(?:'s|s)?|dada(?:r|bhai)?|dadi(?:r)?|nana(?:r)?|nani(?:r)?|chacha(?:ra|r)?|kaka(?:ra)?|uncles?|fufu(?:ra)?|mama(?:ra)?", 'দাদা|দাদার|দাদী|দাদি|নানা|নানী|নানি|চাচা|কাকা|ফুফু|মামা'),
  before: re('before|age|aage|agei|predeceased|earlier', '‹আগে|আগেই|পূর্বে›'),
  toOne: re("(?:one|only|eldest|youngest|elder|younger|a\\s+single)\\s+(?:son|child|daughter|brother)|(?:boro|choto|chhoto|mejo|ek)\\s*(?:chele|vai|bhai|sontan|meye)|(?:vai|bhai|chele)\\s*(?:ke|er\\s*name)|(?:my|our)\\s+(?:brother|sister)|disinherit\\w*", '(?:এক|বড়|ছোট|মেজো|একমাত্র|শুধু)\\s*(?:ছেলে|ভাই|সন্তান|মেয়ে)|(?:ভাই|ছেলে)(?:কে|য়ের\\s*নামে|ের\\s*নামে|র\\s*নামে)'),
  gifted: re('heba|hiba|gift(?:ed)?|will(?:ed)?|likhe\\s*(?:dise|diyeche|dilo|diyechen|dicche)|dan\\s*(?:kore|patra|potro)|donpotro|transferred|gave\\s+(?:all|everything|the\\s+whole)|heba\\s*\\w*|likhe\\s*\\w+|likhiye\\s*\\w+', 'হেবা|দানপত্র|(?<![\\u0980-\\u09FF])দান\\s*কর|লিখে\\s*দি|রেজিস্ট্রি\\s*করে\\s*দি|উইল|লিখিয়ে\\s*নি|লিখে\\s*নি|হেবা'),
  oldParentHelp: re("vat|khabar|khawa|khete|khorch|khoroch|dekhe\\s*na|dekhashona|look\\s+after|take\\s+care|care\\s+(?:of|for)|feed|support|maintain|voron\\s*poshon|voronposhon|ber\\s*kore|threw|throw\\w*|briddhashrom|old\\s+age\\s+home|neglect\\w*|abandon\\w*", 'খেতে\\s*দ|খাবার\\s*দ|দেখে\\s*না|দেখাশোনা|দেখভাল|খোঁজ\\s*(?:খবর\\s*)?(?:নেয়|নেন|রাখে)\\s*না|ভরণ\\s*-?\\s*পোষণ|ভরণপোষণ|খরচ\\s*দ|বের\\s*করে\\s*দ|তাড়িয়ে|বৃদ্ধাশ্রম|ওষুধ'),
  offspring: re('sons?|daughters?|children|child|chele(?:ra|der)?|chhele|meye(?:ra)?|sontan(?:ra)?|shontan(?:ra)?|chele\\s*meye', 'ছেলে|মেয়ে|সন্তান|পুত্র'),
  oldSelf: re("old|elderly|aged|briddho|buro|buri|ma\\s*-?\\s*baba(?:r|ke)?|baba\\s*-?\\s*ma(?:yer|ke|r)?|parents?(?:'|'s)?|mother|father", 'বৃদ্ধ|বুড়ো|বুড়ি|বয়স্ক|মা\\s*-?\\s*বাবা|বাবা\\s*-?\\s*মা|পিতা\\s*-?\\s*মাতা|বাবা|মাকে|আমাকে'),
  nominee: re('nominees?|nomini', 'নমিনি|নমিনী|মনোনীতক'),
  forged: re("forg\\w*|fake\\s+(?:deeds?|documents?|papers?|dolil)|jal\\s*(?:dolil|kagoj|soi|doliler|shakkhor)|jaal\\s*(?:dolil|kagoj)|vua\\s*(?:dolil|kagoj)|bhua\\s*(?:dolil|kagoj)|nokol\\s*dolil|(?:shoi|soi|sign|signature|sakkhor|shakkhor)\\s*(?:nokol|jal|jaal|copy|forge\\w*)|nokol\\s*(?:kore|soi|shoi)|(?:mrito|dead)[^.?!]{0,20}(?:dolil|deed)", 'জাল\\s*(?:দলিল|কাগজ|সই|স্বাক্ষর|করে)|ভুয়া\\s*(?:দলিল|কাগজ)|নকল\\s*দলিল|দলিল\\s*জাল|(?:সই|স্বাক্ষর|টিপসই)\\s*(?:নকল|জাল)|(?:নকল|জাল)\\s*(?:করে|সই|স্বাক্ষর)'),
  deed: re('deeds?|dolil|land|jomi|property', 'দলিল|জমি|সম্পত্তি'),
  baina: re("baina(?:r|namar|patra|potro)?|bayna(?:r|namar|nama|potro)?|bainanama|earnest\\s+money|(?:advance|booking|part\\s+payment)[^.?!]{0,50}\\b(?:land|plot|jomi)|(?:land|plot|jomi)[^.?!]{0,50}\\b(?:advance|part\\s+payment)", 'বায়না|বায়নাপত্র|বায়নানামা|(?:জমি|প্লট)[^।?!]{0,40}(?:অগ্রিম|অ্যাডভান্স)|(?:অগ্রিম|অ্যাডভান্স)[^।?!]{0,40}(?:জমি|প্লট)'),
  possession: re("possession|dokhol|dakhal|hand(?:ed|ing)?\\s+(?:it\\s+|the\\s+land\\s+)?over|bujhiye|chare\\s*na|charche\\s*na|chartese\\s*na|registry|registration|register", 'দখল|বুঝিয়ে|ছাড়ছে|ছাড়ে|রেজিস্ট্রি|রেজিস্ট্রেশন'),
  bought: re("bought|buy|purchas\\w*|paid\\s+(?:in\\s+)?full(?:y)?|full\\s+(?:payment|price|money)|kin(?:si|echi|chi|lam|e)|kena|purata|puro\\s*taka|seller|dam\\s*(?:disi|diyechi|diye)|taka\\s*(?:disi|diyechi|diye|dewar|deyar)|book(?:ed|ing|\\s*kor\\w*)?|kisti|installments?|instalments?|sold|deed", 'কিনে|কিনছি|কিনলাম|কেনা|ক্রয়|পুরো\\s*(?:টাকা|দাম)|সব\\s*টাকা\\s*দি|বিক্রেতা|দাম\\s*(?:দি|পরিশোধ)|দলিল\\s*(?:হয়ে|করে|হয়েছে|হইছে)|বুকিং|কিস্তি|টাকা\\s*(?:দিয়েছি|দিছি|দেওয়ার|দিয়েও|পরিশোধ)'),
  boundary: re("boundar(?:y|ies)|simana(?:r|y)?|shimana(?:r)?|ail|(?:built|building|put\\s+up|raised|made)\\s+(?:a\\s+)?(?:wall|fence|house|room)\\s+(?:on|in|over|inside)\\s+(?:my|our)|wall|fence|encroach\\w*|deyal|dewal|bera|pillars?|pilar|khuti|khunti|(?:pasher|pashe)\\s*(?:lok|jon)", 'সীমানা|আইল|দেয়াল|দেওয়াল|প্রাচীর|বেড়া|পিলার|পিলার|খুঁটি'),
  path: re("path(?:way)?|passage|access|road\\s+to|way\\s+to\\s+(?:my|our)|rasta(?:ta|r)?|entrance|jatayat|cholachol\\w*|ber\\s*(?:hoite|hote)", 'রাস্তা|‹পথ|পথটা›|চলাচল|যাতায়াত|গেট|বের\\s*হতে'),
  blockWay: re("block\\w*|clos(?:e|ed|ing)|shut|obstruct\\w*|(?:bondho|bondo|bandho|atke|atkai)\\s*(?:kor\\w*|di\\w*|rakh\\w*)?|won'?t\\s+let\\s+(?:me|us)\\s+(?:use|pass|walk)|par(?:i|chi|tesi|tasi)\\s*na|dey\\s*na|dicche\\s*na", 'বন্ধ|আটকে|আটকি|বাধা|দেয়\\s*না|দিচ্ছে\\s*না|দেয়াল|বেড়া'),
  grab: re("(?:forcibly|illegally)\\s+\\w+|grab\\w*|occup\\w*|dispossess\\w*|encroach\\w*|dokhol\\w*|dakhal|bedokhol|jor\\s*kore|jobor\\s*dokhol|took\\s+over|taken\\s+over|captur\\w*|(?:jomite|jomi\\s*te|jaygay|land)[^.?!]{0,50}(?:ghor|house|room|shed)\\s*(?:tul\\w*|banai\\w*|bania\\w*|kor\\w*|built)|(?:built|building|put\\s+up)\\s+(?:a\\s+)?\\w+\\s+on\\s+(?:my|our)|beding\\w*|charche\\s*na|chare\\s*na|(?:chas|chash)\\s*kor\\w*", 'দখল|বেদখল|জোর\\s*করে|জবরদখল|উচ্ছেদ|(?:জমিতে|জায়গায়)[^।?!]{0,50}(?:ঘর|বাড়ি|দোকান|দেয়াল)\\s*(?:তুল|তোল|বানা|কর)|চাষ\\s*কর(?:ছে|ে)'),
  record2: re("khatian|khotian|khotiyan|record(?:s|e|er)?|porcha|bs|rs|jorip|survey", 'খতিয়ান|রেকর্ড|পর্চা|জরিপ|‹আরএস|বিএস|এসএ|সিএস›'),
  wrongName: re('wrong|vul|bhul|error|mistake\\w*|incorrect|(?:onno|onner|onnor)\\s*(?:jon\\w*\\s*)?(?:name|nam)|someone\\s+else|correct(?:ion|ed)?|songshodhon|shongshodhon|(?:onno|onner|onnor|arek)\\s*(?:\\w+\\s+)?(?:nam|name)|(?:nam|name)\\s*(?:uthe|uthse|utheche|ase|ache|ashe|asche|bad|missing|nai)|(?:my|our)\\s+name\\s+(?:is\\s+)?(?:not|missing)', 'ভুল|অন্যের\\s*নাম|আরেকজনের\\s*নাম|সংশোধন|অন্য\\s*(?:জনের|লোকের|কারো|কারও)\\s*নাম|নাম\\s*(?:উঠে|উঠছে|ওঠে|বাদ|নেই|আসেনি|এসেছে)|কম\\s*(?:দেখা|লেখা)'),
  mutation: re('mutation|namjari|nam\\s*jari|namjarir|kharij', 'নামজারি|মিউটেশন|নাম\\s*জারি|খারিজ'),
  flat: re('flats?|apartments?|flat\\s*(?:er|book\\w*)', 'ফ্ল্যাট|অ্যাপার্টমেন্ট|এপার্টমেন্ট|ফ্ল্যাট'),
  developer: re('developers?|builders?|real\\s*estate|housing\\s*company|project', 'ডেভেলপার|ডেভলপার|রিয়েল\\s*এস্টেট|হাউজিং|আবাসন\\s*কোম্পানি|বিল্ডার|প্রকল্প|প্রজেক্ট'),
  rentUp: re("(?:increas|rais|hik)\\w*|bara(?:ise|iche|iyeche|cche|y|te|ice|no)\\w*|barai\\w*|baray|beshi\\s*(?:vara|bhara)", 'বাড়(?:ায়|িয়ে|াচ্ছে|াতে|াবে|ানো|তি|ালো)|বৃদ্ধি'),
  leaveHome: re("(?:leave|vacate|out\\s+of|move\\s+out|out\\s+within|evict\\w*)|(?:charte|charthe|chere\\s*dite|chhere\\s*dite|namte)\\s*(?:bol\\w*)?|(?:out|gone)\\s+(?:within|by|in)|ber\\s*kore|kick\\w*\\s+(?:me|us)\\s+out|(?:chole|chere)\\s*(?:jai|jete|dei|jao\\w*)|(?:pani|water|gas|current|bidyut|electricity|line)\\s*(?:\\w+\\s+){0,2}(?:bondho|kete|cut|off)|(?:cut|cuts|cutting|stopped)\\s+(?:off\\s+)?(?:the\\s+|my\\s+|our\\s+)?(?:water|gas|electricity|power)|lock\\w*\\s+(?:me|us)\\s+out|tala\\s*(?:mere|lagi\\w*)", 'ছাড়তে|ছেড়ে\\s*দিতে|উচ্ছেদ|বের\\s*করে|নামিয়ে|বের\\s*হয়ে\\s*যেতে|চলে\\s*যেতে\\s*বল|(?:পানি|গ্যাস|বিদ্যুৎ|কারেন্ট|লাইন)[^।?!]{0,25}(?:বন্ধ|কেটে|কাট)|তালা\\s*(?:মেরে|লাগি|দি)|ছেড়ে\\s*(?:যেতে|চলে)'),
  advance: re('advance(?:d)?|deposit|agrim|jamanot|security\\s+money', 'অ্যাডভান্স|এডভান্স|অগ্রিম|জামানত'),
  hacked: re('hack\\w*|(?:account|id|page)\\s+(?:taken\\s+over|stolen|compromised)|(?:id|account|facebook|fb)\\s*(?:te|e)?\\s*(?:dhukte|login\\s*korte)\\s*par(?:i|chi|tesi|tesina|tasi)\\s*na|password\\s*(?:change|bodle)\\s*kore', 'হ্যাক|(?:আইডি|অ্যাকাউন্ট|একাউন্ট)(?:তে|ে|তেই)?\\s*(?:ঢুকতে|লগইন\\s*করতে)\\s*পার(?:ছি|ি)\\s*না|পাসওয়ার্ড\\s*(?:বদল|পাল্ট|পরিবর্তন)'),
  account: re('facebook|fb|account|id|page|profile|whatsapp|gmail|email|instagram|imo|messenger|telegram|tiktok|youtube|channel', 'ফেসবুক|আইডি|অ্যাকাউন্ট|একাউন্ট|পেজ|পেইজ|প্রোফাইল|হোয়াটসঅ্যাপ|ইমেইল|জিমেইল|ইনস্টাগ্রাম|ইমো|মেসেঞ্জার|টেলিগ্রাম|টিকটক|ইউটিউব|চ্যানেল'),
  fakeId: re("(?:fake|fek|vua|bhua|vuya|duplicate|false)\\s*(?:\\w+\\s+){0,2}(?:id|account|profile|page|facebook|fb)|(?:id|account|profile|page)\\s*(?:khul\\w*|open\\w*|create\\w*|made|baniye\\w*|banai\\w*)|impersonat\\w*\\s+me|pretend\\w*\\s+to\\s+be\\s+me|(?:using|used|use)\\s+my\\s+(?:name|photo|picture|identity)\\w*", '(?:ফেক|ভুয়া|নকল|মিথ্যা)\\s*(?:ফেসবুক\\s*)?(?:আইডি|অ্যাকাউন্ট|একাউন্ট|প্রোফাইল|পেজ|পেইজ)|(?:আইডি|অ্যাকাউন্ট|একাউন্ট|প্রোফাইল|পেজ)\\s*(?:খুলে|খুলছে|খোলা|বানিয়ে|চালা)|(?:নাম|ছবি|পরিচয়)\\s*(?:আর\\s*ছবি\\s*|ও\\s*ছবি\\s*)?(?:ব্যবহার|দিয়ে)\\s*(?:করে\\s*)?[^।?!]{0,20}(?:আইডি|অ্যাকাউন্ট|একাউন্ট|প্রোফাইল|পেজ)'),
  mfs: re("bkash(?:er|e)?|b-?kash|bikash(?:er|e)?|nagad(?:er|e)?|nogod(?:er|e)?|rocket|upay|mfs|mobile\\s*banking|otp|wallet", 'বিকাশ|নগদ(?!\\s*টাকা)|রকেট|উপায়\\s*(?:অ্যাপ|একাউন্ট)|মোবাইল\\s*ব্যাংকিং|ওটিপি'),
  bank: re("bank(?:s|er|e|ing)?|atm|(?:credit|debit|visa|master)\\s*card|card(?:s|er|ta)?|internet\\s+banking", 'ব্যাংক|ব্যাঙ্ক|কার্ড|এটিএম'),
  gone: re("(?:kete|tule|uthaiya|utiye|uthiye|soriye|transfer\\s*kore|niye)\\s*(?:niye\\w*|nise|nice|nilo|niche|gese|geche|felse|felche)|kete\\s*nise|gayeb|ghayeb|udhao|nai\\s*hoye|chole\\s*(?:gese|geche)|disappear\\w*|vanish\\w*|missing|withdr[ae]w\\w*|deduct\\w*|stolen|stole|took|taken|empt(?:y|ied)|gone|unauthori[sz]ed|without\\s+my\\s+(?:permission|knowledge)|used\\s+my|(?:onno\\s*keu|someone)[^.?!]{0,30}(?:shopping|purchas\\w*|use|used)|hack\\w*|transactions?\\s+(?:i|that\\s+i)|(?:ekhon\\s*)?(?:nai|nei|0|zero)|balance\\s*(?:nai|zero|0)|sob\\s*(?:gese|geche|shesh|ses)|kome\\s*(?:gese|geche)", 'কেটে\\s*(?:নি|গে)|তুলে\\s*(?:নি|ফে)|উধাও|গায়েব|চলে\\s*গে|সরিয়ে|নিয়ে\\s*(?:গে|নি)|নিয়ে\\s*নি|চুরি|হ্যাক|অজান্তে|অনুমতি\\s*ছাড়া|অন্য\\s*কেউ|নেই|হাতিয়ে|খোয়া|কেনাকাটা|নাই|শূন্য|কমে\\s*গে|খালি|শেষ'),
  wrongNo: re("(?:wrong|vul|bhul|mistaken)\\s*(?:\\w+\\s+){0,2}(?:number|numbers|nombor|nambar|person|account|jon)\\w*|(?:by\\s+mistake|mistakenly|vule|bhule|vul\\s*kore|bhul\\s*kore)", 'ভুল\\s*(?:করে|নাম্বার|নম্বর|একাউন্ট|অ্যাকাউন্ট|জনকে|মানুষ|লোক)|ভুলে\\s*(?:অন্য|টাকা|আরেক)|অন্য\\s*(?:নাম্বারে|নম্বরে)'),
  sent: re("sent|send|transfer\\w*|path(?:iye|aisi|ano|ailam|iyechi|ai)\\w*|chole\\s*(?:gese|geche)|went|gese|dise|disi|bkash|nagad|money|taka", 'পাঠি|পাঠা|চলে\\s*গে|সেন্ড|ট্রান্সফার|টাকা'),
  goods: re("products?|goods|items?|dress|sharee|saree|phones?|shoes?|parcel|order(?:ed|s)?|deliver\\w*|ponno|jinish|jinis|mal|maal|kapor|jama|watch|laptop|seller|purchase\\w*", 'পণ্য|প্রোডাক্ট|জিনিস|‹মাল›|পার্সেল|অর্ডার|ডেলিভারি|শাড়ি|জামা|জুতা|কাপড়|ড্রেস'),
  invest: re("invest\\w*|(?:double|dibgun|digun|profit|lav|labh)\\s*(?:hobe|dibe|return|korbe|money)?|trading|crypto|mlm|binance|scheme|ponzi|lottery|prize|forex|earning\\s*(?:app|site)|lobh|task|telegram\\s*(?:e|task)?|mtfe|part\\s*-?\\s*time\\s*(?:job|kaj)|ghore\\s*bose\\s*(?:income|ay|aay)|(?:taka|money)\\s*(?:rekhe|rakhle|deposit)[^.?!]{0,30}|share\\s*market|daily\\s*income|returns?", 'ইনভেস্ট|বিনিয়োগ|দ্বিগুণ|ডাবল|ডবল|লাভ\\s*(?:দেবে|দিবে|দেওয়ার|দেয়ার)|মুনাফা|লটারি|পুরস্কার|ট্রেডিং|ক্রিপ্টো|এমএলএম|স্কিম|সমিতি|টাস্ক|ঘরে\\s*বসে\\s*(?:আয়|ইনকাম)|(?:টাকা|সঞ্চয়)\\s*(?:রেখে|জমা\\s*রাখ)|এমটিএফই|দৈনিক\\s*(?:আয়|ইনকাম)|পার্ট\\s*-?\\s*টাইম'),
  jobPromise: re("(?:promis\\w*|offer\\w*|guarantee\\w*|dibe\\s*bole|dibo\\s*bole|deyar\\s*(?:kotha|nam)\\w*|dewar\\s*(?:kotha|nam)\\w*|diye\\s*dibe|paiye\\s*dibe|kotha\\s*bole|in\\s+the\\s+name\\s+of|for\\s+(?:a\\s+)?(?:\\w+\\s+)?job)", 'দেওয়ার\\s*(?:কথা|নাম|আশ্বাস|প্রলোভন|লোভ)|দেয়ার\\s*(?:কথা|নাম)|দেবে\\s*বলে|দিবে\\s*বলে|পাইয়ে\\s*দে|আশ্বাস|প্রলোভন|কথা\\s*বলে|নাম\\s*করে|লোভ\\s*দেখি'),
  job: re('jobs?|chakri|chakuri|employment|visa|recruit\\w*', 'চাকরি|চাকুরি|চাকরী|নিয়োগ'),
  abroad: re("abroad|overseas|foreign|bidesh(?:e|er)?|bides(?:h)?e?|saudi|malaysia|dubai|qatar|kuwait|oman|italy|europe|singapore|visa", 'বিদেশ|সৌদি|মালয়েশিয়া|দুবাই|কাতার|কুয়েত|ওমান|ইতালি|ইউরোপ|সিঙ্গাপুর|ভিসা'),
  broker: re("broker|dalal(?:ra|er)?|agen(?:t|cy|ts)|adom\\s*bepari|recruit\\w*", 'দালাল|এজেন্সি|এজেন্ট|আদম\\s*ব্যাপারী|আদম\\s*ব্যবসায়ী'),
  cheque: re('cheques?|(?:check|chek)\\s*(?:\\w+\\s+){0,3}(?:bounc\\w*|dishono\\w*|dishonou?r|ferot|return\\w*)|bounc\\w*|dishonou?r\\w*', 'চেক|ডিজঅনার|ডিসঅনার'),
  partner: re('(?:business\\s*)?(?:partners?|partnar)|partnership|ongshidar|shorik', 'পার্টনার|অংশীদার|শরিক\\s*ব্যবসা'),
  business: re('business|bebsha|babsha|byabsha|bebsa|babosha|company|shop|partnership', 'ব্যবসা|দোকান|কোম্পানি'),
  interest: re("interest|sud(?:er|e|i)?|shud(?:er|e|i)?|loan\\s*shark|money\\s*-?\\s*lender\\w*|mohajon\\w*|dadon", 'সুদ|মহাজন|দাদন'),
  loan: re("loans?|lent|lend|borrow\\w*|dhar|dhaar|udhar|owes?|rin|kisti|installments?|instalments?|karjo|debts?|haolat|hawlat", '‹ধার|ধারে|ধারের›|ঋণ|কিস্তি|কর্জ|হাওলাত|লোন|পাওনা'),
  lender: re("ngo(?:r|s)?|kisti|installments?|instalments?|loan\\s*app|micro\\s*-?(?:credit|finance)|grameen|brac|asa|collect(?:or|ors|ion)|recovery\\s+agent|recovery|loan", 'এনজিও|কিস্তি|লোন\\s*অ্যাপ|লোন|ঋণ|সমিতি|আদায়কারী'),
  harassAct: re("harass\\w*|insult\\w*|abus\\w*|shout\\w*|threat\\w*|gali|galagali|opoman|humki|contacts?|humiliat\\w*|come\\s+to\\s+my|(?:basay|barite|bari|basa)\\s*(?:ese|eshe|ashe|ase)|jamela|jhamela|chap\\s*(?:dey|dicche)|calling\\s+my|pressur\\w*|(?:ghorer|basar)?\\s*(?:jinis|goru|tv|fridge)\\s*(?:niye|nite)|niye\\s*jete\\s*chay|(?:take|took|taking)\\s+(?:my|our)\\s+(?:things|belongings|cow|tv)|tala", 'অপমান|গালি|গালাগাল|হয়রানি|হুমকি|ভয়\\s*দেখা|বাসায়\\s*(?:এসে|আসে)|বাড়িতে\\s*(?:এসে|আসে)|বাড়ি\\s*এসে|চাপ\\s*দি|ঝামেলা|কন্টাক্ট|বিরক্ত|জিনিস(?:পত্র)?\\s*(?:নিয়ে|তুলে)|(?:গরু|টিন|আসবাব)[^।?!]{0,20}নিয়ে|তালা'),
  gamble: re("gambl\\w*|bett?ing|casino|1x\\s*bet|bet\\s*365|jua|juwa|juar|juya|joya\\s*khel\\w*|baji(?:r)?|1\\s*x\\s*bet|one\\s*x\\s*bet|1xbet|bets?|mostbet|teen\\s*patti|tin\\s*patti|online\\s*tas|(?:ipl|cricket|khela)[^.?!]{0,20}(?:baji|bet)", 'জুয়া|বেটিং|ক্যাসিনো|বাজি\\s*(?:ধর|খেল)|ওয়ানএক্সবেট|এক্স\\s*বেট|বেট(?:ে|ে\\s*আসক্ত|ার|\\s*ধর)|তিন\\s*পাত্তি|অনলাইনে\\s*তাস'),
  extort: re("extort\\w*|chada|chadabaj\\w*|chanda|chandabaj\\w*|protection\\s+money|toll\\s+money|(?:local\\s+)?(?:thugs?|goons?|gang|mastans?)[^.?!]{0,40}(?:money|taka)|mastan\\w*|goonda\\w*|gunda\\w*|(?:cadre|neta|party)r?\\s*(?:lok|chele)\\w*|unless\\s+(?:i|we)\\s+pay|pay\\s+(?:them\\s+)?or\\s+(?:they|he)", 'চাঁদা|মাস্তান|সন্ত্রাসী|(?:দলের|নেতার|পার্টির)\\s*(?:লোক|ছেলে)'),
  snatched: re("snatch\\w*|mugg\\w*|chintai\\w*|chhintai\\w*|chinotai|chin(?:iye|aiya)\\s*(?:nise|niyeche|niche)|tan\\s*(?:diye|dia|mere)|kere\\s*(?:nise|niyeche)|robb(?:ed|ery|er|ers)|knife\\s*point|gun\\s*point", 'ছিনতাই|ছিনিয়ে|কেড়ে\\s*নি|টান\\s*(?:দিয়ে|মেরে)|ডাকাত'),
  steal: re("theft|thie(?:f|ves)|steal\\w*|stole|stolen|burgl\\w*|broke\\s+in\\w*|break\\s*-?\\s*in|churi|chori|curi|cori|chor", 'চুরি|চোর|সিঁধ|তালা\\s*ভেঙে|তালা\\s*ভেঙ্গে'),
  home: re("hous(?:e|es)|home|room|flat|apartment|basa(?:y|r|te)?|bari(?:te|r)?|ghor(?:e|er)?|shop|dokan(?:e|er)?|store|gold|jewel\\w*|gohona", 'বাসা|বাড়ি|ঘর|দোকান|গহনা|স্বর্ণ|সোনা|অলংকার|আলমারি'),
  beat: re("beat(?:s|en|ing)?|hit(?:s|ting)?|slap\\w*|punch\\w*|kick\\w*|assault\\w*|attack\\w*|injur\\w*|stab\\w*|mardhor|mar\\s*dhor|maramari|mereche|merece|marse|marche|marlo|mere\\s*(?:rokto|matha|hat|pa|jokhom|ahoto)|pitai\\w*|pitay\\w*|pitiye\\w*|kopai\\w*|kupi\\w*|broke\\s+my|pit(?:ay|ai|ae|aise|aiche|iyeche|aay|e)|pitan|mare|maare|maren|marchhe|gaye?\\s*hat\\s*(?:tol\\w*|tul\\w*)|venge\\s*(?:dise|diyeche|gese)|fata\\w*|rokt\\w*|nirjaton", 'মারধর|মারছে|মেরেছে|মেরে\\s*(?:মাথা|রক্ত|হাত|পা|জখম|আহত|আমার)|মারল|মারলো|মারে(?![\\u0980-\\u09FF])|পিটি|পেটা|কুপি|কোপ|আঘাত|হামলা|জখম|মারামারি|থাপ্পড়|ঘুষি|লাঠি|মারে(?:ন)?(?![\\u0980-\\u09FF])|পিটায়|পেটায়|গায়ে\\s*হাত\\s*(?:তুল|তোল)|নির্যাতন|রক্তাক্ত|ফাটিয়ে|ভেঙে\\s*দি'),
  lost: re("lost|lose|misplac\\w*|harai\\w*|hariye\\w*|haray\\w*|hariya\\s*\\w*|khuje\\s*pa(?:cchi|i)\\s*na|fele\\s*(?:eshe\\w*|ese\\w*|ash\\w*|diye\\w*|gese\\w*|raikha)|(?:left|forgot)\\s+(?:my|the)\\s+\\w+\\s+(?:in|on)|pore\\s*(?:gese|geche)|chole\\s*gese\\s*kothay", 'হারিয়ে|হারাইছ|হারাই|হারানো|হারাল|খুঁজে\\s*পাচ্ছি\\s*না|ফেলে\\s*(?:এসেছি|আসছি|রেখে)|পড়ে\\s*গে|খোয়া'),
  thing: re("phone|mobile|sim|nid|id\\s*card|national\\s+id|passport|wallet|bag|purse|certificate|documents?|papers?|licen[cs]e|card|keys?|manibag|money\\s*bag|kagoj(?:potro)?|laptop|voter\\s*card|cheque\\s*book|file|marksheet|admit|registration|voter", 'মোবাইল|ফোন|সিম|এনআইডি|পরিচয়পত্র|পাসপোর্ট|মানিব্যাগ|ব্যাগ|সার্টিফিকেট|সনদ|কাগজ|দলিল|লাইসেন্স|কার্ড|চাবি|ল্যাপটপ|ফাইল|মার্কশিট|অ্যাডমিট|ভোটার\\s*কার্ড|চেক\\s*বই'),
  found: re("(?:i\\s+)?found\\s+(?:a|an|some|money|someone|this|the)|(?:keep|keeping)\\s+(?:the\\s+)?(?:money|\\w+)\\s+(?:i|that\\s+i)\\s+found|kur(?:iye|aiya|ie)\\s*(?:pa\\w*)?|rastay\\s*(?:\\w+\\s+){0,4}pa(?:isi|iyechi|yechi|echi)|finders?\\s*keepers?|picked\\s+up", 'কুড়িয়ে|কুড়ানো|(?:রাস্তায়|বাসে|পথে|রিকশায়|দোকানে)[^।?!]{0,30}(?:পেয়েছি|পাইছি|পেলাম)'),
  defame: re("defam\\w*|slander\\w*|libel|spread\\w*\\s+(?:\\w+\\s+)?(?:lies|rumou?rs|false)|(?:mittha|mithya|baje|vul)\\s*(?:kotha\\s*)?(?:rot\\w*|chor\\w*|bol\\w*|likh\\w*|post)|bodnam|manhani|man\\s*hani|kutsha|reputation|sunam|choritro|character|(?:nam|name)\\s*(?:e|niye)\\s*(?:baje|kharap|mittha)|(?:everyone|people)\\s+(?:that\\s+)?i\\s+(?:am|stole)", 'মানহানি|বদনাম|কুৎসা|অপপ্রচার|অপবাদ|সুনাম|মিথ্যা\\s*(?:কথা|অভিযোগ|পোস্ট|তথ্য)?[^।?!]{0,25}(?:রট|ছড়|লিখ|বলে\\s*বেড়া|পোস্ট)|গুজব|চরিত্র|কলঙ্ক|নামে\\s*(?:বাজে|খারাপ|মিথ্যা)\\s*কথা'),
  noise: re("loud|nois(?:e|y)|mike|mic|speakers?|sound\\s*(?:box|system)|dj|uchu\\s*(?:shobde|sobde|awaj\\w*|volume)|jore\\s*(?:gan|mike|music|shobdo)|gan\\s*baja\\w*|party|music", 'জোরে\\s*(?:গান|মাইক|শব্দ|বাজ|মিউজিক)|উচ্চ\\s*(?:শব্দ|স্বর|আওয়াজ)|উচ্চস্বরে|মাইক|সাউন্ড\\s*(?:বক্স|সিস্টেম)|গান\\s*বাজ|শব্দ\\s*দূষণ|শব্দে|আওয়াজ|হৈচৈ|ডিজে'),
  vehicle: re("bus(?:es)?|truck|car|motor\\s*cycle|motorcycle|bike|cng|auto(?:rickshaw)?|vehicle|gari(?:r|te)?|lorry|driver|road\\s+accident|van|pickup", '‹বাস|বাসের›|ট্রাক|গাড়ি|মোটরসাইকেল|বাইক|সিএনজি|অটো|প্রাইভেট\\s*কার|পিকআপ|লরি|সড়ক|ড্রাইভার'),
  crash: re("accident|crash\\w*|hit\\s+(?:by|me|my|him|her)|ran\\s+over|run\\s+over|dhakka|chapa|durghotona|durghotonay|collision|collided|compensation|knocked|dhakkay|dhaka\\s*(?:dise|diyeche|mer\\w*)|mere\\s*(?:dise|chole)|under\\s+a", 'দুর্ঘটনা|ধাক্কা|চাপা|এক্সিডেন্ট|অ্যাক্সিডেন্ট|পিষ্ট|ধাক্কায়|মেরে\\s*দিয়ে'),
  doctor: re("doctors?|dr|hospital|clinic|surgery|surgeon|operation|treatment|medical|daktar(?:er)?|chikitsha\\w*|nurse|diagnos\\w*", 'ডাক্তার|চিকিৎসা|চিকিৎসক|হাসপাতাল|ক্লিনিক|অপারেশন|অস্ত্রোপচার|নার্স'),
  wrong: re("wrong\\w*|negligen\\w*|careless\\w*|vul|bhul|malpractice|mistake\\w*|obohela\\w*|died|misdiagnos\\w*|botched|obohel\\w*|delay|dead", 'ভুল|অবহেলা|গাফিলতি|অপচিকিৎসা|মারা\\s*গে'),
  foodPlace: re("restaurants?|hotel(?:er)?|cafe|food(?:panda)?|khabar(?:e|er)?|biryani|kacchi|canteen|fast\\s*food", 'রেস্টুরেন্ট|রেস্তোরাঁ|রেস্তোরা|হোটেল|খাবার|ক্যান্টিন|কাচ্চি|বিরিয়ানি|ফাস্টফুড'),
  foodBad: re("poison\\w*|sick|ill|telapoka|cockroach|insect|poka|hair|rotten|poca|pocha|bashi|stale|dirty|unhygienic|diarrh\\w*|vomit\\w*|osustho|oshustho|pet\\s*kharap|vejal|bhejal|adulterat\\w*|sick\\s+after|food\\s*poison\\w*", 'পয়জনিং|অসুস্থ|তেলাপোকা|পোকা|পচা|বাসি|নোংরা|ডায়রিয়া|বমি|পেট\\s*খারাপ|ভেজাল|চুল\\s*পে|বিষক্রিয়া|ফুড\\s*পয়জন|খারাপ\\s*খাবার|টক'),
  expired: re("expir\\w*|date\\s*(?:over|expire\\w*|par|shesh|ses)|(?:past|out\\s+of)\\s+(?:its\\s+|the\\s+)?(?:date|expiry)|meyad\\w*\\s*(?:shesh|ses|par|nai|uttirno)?", 'মেয়াদোত্তীর্ণ|মেয়াদ\\s*(?:শেষ|পার|নেই|নাই|চলে|উত্তীর্ণ)|ডেট\\s*(?:এক্সপায়ার|শেষ|ওভার)|এক্সপায়ার'),
  price: re("mrp|(?:printed|fixed|label|package|marked|government)\\s+(?:price|rate|fare)|over\\s*-?\\s*charg\\w*|charged\\s+(?:me\\s+)?(?:more|extra)|(?:beshi|barti|otirikto)\\s*(?:dam|daam|taka|mullo)|(?:dam|daam|rate)\\s*(?:beshi|barti)|gayer\\s*(?:dam|mullo|rate)|more\\s+than\\s+(?:the\\s+)?(?:printed|mrp|price)|(?:\\d+\\s*(?:taka|tk)?\\s*(?:er\\s*)?(?:jinis|jaygay|bodole|ponno)[^.?!]{0,30}\\d+)|double\\s*(?:dam|price)|(?:dam|daam)\\s*(?:rakh\\w*|ney|nei|nise|nicche)|(?:took|charg\\w*)\\s+\\d+[^.?!]{0,30}(?:instead|printed|mrp)", 'গায়ের\\s*(?:দাম|মূল্য|রেট)|(?:বেশি|অতিরিক্ত|বাড়তি)\\s*(?:দাম|মূল্য|দামে|মূল্যে|টাকা)|দাম\\s*(?:বেশি|বাড়িয়ে)|এমআরপি|নির্ধারিত\\s*(?:দাম|মূল্য|ভাড়া)|মোড়কের|টাকার\\s*(?:জায়গায়|বদলে|জিনিস)|দ্বিগুণ\\s*দাম|দাম\\s*(?:রাখ|নিচ্ছে|নিয়েছে)'),
  shop: re("shop(?:keeper)?|store|dokan(?:dar|e|er)?|pharmacy|seller|market|super\\s*shop|bazar(?:e)?|medicines?|osudh|oshudh|product|charged", 'দোকান|ফার্মেসি|ফার্মেসী|বাজার|সুপারশপ|বিক্রেতা|ওষুধ|ঔষধ|পণ্য|পানি|রাখছে|নিচ্ছে|নিয়েছে'),
  maternity: re("maternity|pregnan\\w*|matrit\\w*|matritto\\w*|gorbhobot\\w*|gorvoboti|delivery\\s+leave", 'মাতৃত্ব|প্রসূতি|গর্ভবতী|অন্তঃসত্ত্বা|প্রেগন্যান্ট|প্রসবকালীন'),
  workRight: re('leave|job|work\\w*|office|company|factory|employer|chuti|chhuti|chakri|salary|beton|benefit|paid|fired|dismiss\\w*|boss', 'ছুটি|চাকরি|অফিস|কারখানা|বেতন|ভাতা|সুবিধা|কোম্পানি|মালিক|গার্মেন্ট'),
  sexual: re("sexual\\w*|touch\\w*|grop\\w*|(?:kharap|baje|nongra|osleel|oshlil)\\s*(?:prostab|kotha|ingit|msg|message|vabe)|gay(?:e)?\\s*hat|gaye\\s*hath|molest\\w*|inappropriate\\w*|dirty\\s+(?:comments?|jokes?)|indecent|obscene|bad\\s+(?:proposal|comments?)|flirt\\w*|proposition\\w*|ku\\s*-?prostab\\w*|(?:gaye|gaay|gay|sorire|shorire)\\s*hat\\w*|sorir\\w*\\s*sporsho|jouno\\w*|kharap\\s*(?:nojor|kaj|kaaj)", 'যৌন|(?:খারাপ|বাজে|কু|অশ্লীল|অনৈতিক|নোংরা)\\s*-?\\s*(?:প্রস্তাব|কথা|ইঙ্গিত|মন্তব্য|নজর|স্পর্শ)|কুপ্রস্তাব|গায়ে\\s*হাত|শরীরে\\s*হাত|অশালীন|অশ্লীল|কু\\s*-?\\s*প্রস্তাব|গায়ে\\s*(?:হাত|স্পর্শ)|জড়িয়ে\\s*ধর'),
  workplace: re("office(?:r|e|er)?|boss|manager|supervisor|colleagues?|co-?workers?|work(?:place)?|job|factory|garments?|offc", 'অফিস|‹বস|বসের›|ম্যানেজার|সুপারভাইজার|সহকর্মী|চাকরি|কর্মস্থল|কারখানা|গার্মেন্ট|স্যার'),
  street: re("street|road|way\\s+to|rasta(?:y|r)?|rastay|bus|college|school|para(?:r|y)?|moholla|walk\\w*|outside|market|coaching|cng|train|launch|crowd", 'রাস্তা|পথে|যাওয়ার\\s*সময়|কলেজ|স্কুল|মোড়ে|বাসে|কোচিং|এলাকার|পাড়ার|বখাটে|ট্রেনে|লঞ্চে|ভিড়ে|বাজারে|মার্কেটে'),
  tease: re("teas\\w*|cat\\s*call\\w*|whistl\\w*|eve\\s*-?\\s*teas\\w*|stalk\\w*|follow(?:s|ing|ed)?|shish|pichu\\s*(?:ney|nei|ne)|uttokto|utthokto|uttakto|(?:kharap|baje)\\s*(?:kotha|montobbo|comments?)|harass\\w*|birokto|(?:gaye|gay|gaay|sorire|shorire)\\s*hat\\w*|touch\\w*|grop\\w*|(?:kharap|baje|nongra)\\s*(?:nojor|ingit|isara)|taki(?:ye|a)\\s*thak\\w*", 'উত্যক্ত|উত্ত্যক্ত|টিজ|শিস|পিছু\\s*(?:নেয়|নি)|বাজে\\s*(?:কথা|মন্তব্য)|বিরক্ত|ইভটিজিং|হয়রানি|অশ্লীল|গায়ে\\s*হাত|শরীরে\\s*হাত|(?:খারাপ|বাজে|নোংরা)\\s*(?:ইঙ্গিত|নজর|ইশারা)|তাকিয়ে\\s*থাক'),
  boys: re("boys?|guys?|m[ae]n|chele(?:ra|der|gula)?|bokhate|someone|people|lok|ek\\s*jon|ekjon|jon|lok(?:ta|er)?|he|they|stranger|helper|driver", 'ছেলে|বখাটে|লোক|কেউ|কয়েকজন|একজন|লোকটা|ওরা|তারা|হেলপার'),
  leak: re("blackmail\\w*|sextort\\w*|viral|leak\\w*|nudes?|naked|nogno|intimate|private|personal|gopon|(?:chere|chhere|choriye|charaiya|post|upload|publish)\\s*(?:di\\w*|kor\\w*)?|record(?:ed|ing)?|threat\\w*|sprea\\w*|share|posting|edit(?:ed)?", 'ব্ল্যাকমেইল|ব্ল্যাকমেল|ভাইরাল|ফাঁস|ছেড়ে\\s*দ|ছাড়ার|ছড়|নগ্ন|অন্তরঙ্গ|গোপন|ব্যক্তিগত|রেকর্ড|হুমকি|ভয়\\s*দেখা|এডিট|নেটে'),
  leftWith: re("left\\s+me|ran\\s+(?:away|off)|run\\s+away|eloped|living\\s+with|affair|palai\\w*|paliye\\w*|chole\\s*(?:gese|geche)|vege\\s*(?:gese|geche)|(?:onno|onnyo)\\s*(?:chele|lok|purush|beta)\\w*|another\\s+man|other\\s+man|porokia", 'চলে\\s*গে|পালিয়ে|ভেগে|অন্য\\s*(?:লোক|ছেলে|পুরুষ|কারো|কারও)|পরকীয়া|আরেকজনের'),
  live: re("separat\\w*|alada|maintenance|khoroch|voron\\s*poshon|abandon\\w*|desert\\w*|left|beat\\w*|cruel\\w*|divorc\\w*|talak|biye|married|marry", 'আলাদা|পৃথক|ভরণ|খরচ|ছেড়ে|ফেলে|বিয়ে|নির্যাতন|তালাক|ডিভোর্স|বিচ্ছেদ'),
  unknownNo: re("unknown|anonymous|ochena|ocena|osena|private\\s+number|strange\\s+number", 'অচেনা|অজানা|অপরিচিত|প্রাইভেট\\s*নম্বর'),
  fired: re("fired|sacked|terminat\\w*|dismiss\\w*|laid\\s*off|(?:chakri|job)\\s*(?:theke\\s*)?(?:ber|bad|baad|chole|kheye|khaise|nai)|kicked\\s+out\\s+of\\s+(?:my\\s+)?job|notice\\s*(?:chara|charai)[^.?!]{0,20}(?:chakri|job)|termin\\w*|(?:hotat|hothat)\\s*(?:chakri|job)|chatai\\w*|borkhast\\w*|(?:company|office|factory)\\s*(?:amake\\s*)?(?:\\w+\\s+)?(?:ber|bad|terminate)\\w*|fire\\s*kor\\w*", '(?:চাকরি|চাকুরি)\\s*(?:থেকে\\s*)?(?:বাদ|বের|ছাঁটাই|বরখাস্ত|চলে|খেয়ে|নেই|নাই)|বরখাস্ত|ছাঁটাই|টার্মিনেট'),
};

const M = (t: string) => {
  const c = (...k: Concept[]) => k.every((n) => C[n].test(t));
  const x = (...k: Array<keyof typeof X>) => k.every((n) => X[n].test(t));
  return { c, x };
};

type Rule = [target: string | { hint: EverydayHint }, when: (m: ReturnType<typeof M>, t: string) => boolean];

const hint = (h: EverydayHint) => ({ hint: h });
const DOWRY = re('dowry|joutuk(?:er)?|joutok(?:er)?|jautuk', 'যৌতুক');
const BLACKMAIL = re('blackmail\\w*|sextort\\w*', 'ব্ল্যাকমেইল|ব্ল্যাকমেল');
const PERMISSION_ASK = re('how|kivabe|kibhabe|kemne|ki\\s*ki|what|procedure|process|documents?|cost|fee', 'কীভাবে|কিভাবে|কী\\s*কী|কি\\s*কি|নিয়ম|কত\\s*টাকা|কাগজ');
const CERTIFICATE = re('certificates?|sonod|shonod|ssc|hsc|jsc|nid|passport', 'সনদ|সার্টিফিকেট|এনআইডি|পাসপোর্ট|এসএসসি|এইচএসসি');
const FALSE_CASE = re('(?:fals\\w*|fake|fabricat\\w*|bogus|mittha|mithya|mithha|miththa)\\s+(?:\\w+\\s+){0,4}(?:cases?|mamla\\w*|fir|charges?|accus\\w*)|(?:case|mamla)\\s+(?:\\w+\\s+){0,4}(?:false|fake|mittha|mithya)', '(?:মিথ্যা|মিথ্যে|বানোয়াট|সাজানো|হয়রানিমূলক|ভুয়া)\\s*(?:[\\u0980-\\u09FF]+\\s+){0,3}(?:মামলা|কেস|এজাহার)');
/** Questions about court procedure, or another personal law, need the section itself, not an everyday answer. */
const TECHNICAL = re('g?pf|provident\\s+funds?|appeal\\w*|court\\s+fees?|limitation\\s+(?:act|period|law)|remand|dlr|case\\s+law|succession\\s+certificate|tribunal\\s+order|christians?|buddhists?|topsoil|formalin|developer[^.?!]{0,60}mortgag\\w*|layout\\s+plan|less\\s+(?:rice|weight|oil|than\\s+i\\s+paid)|ojone\\s+kom', 'আপিল|কোর্ট\\s*ফি|তামাদি|রিমান্ড|ডিএলআর|সাকসেশন|উত্তরাধিকার\\s*সনদ|খ্রিস্টান|খ্রিষ্টান|বৌদ্ধ|জিপিএফ|ভবিষ্য\\s*তহবিল|প্রভিডেন্ট|পেনশনের?\\s*(?:টাকা|ফাইল|আবেদন)\\s*(?:কে|কীভাবে|কিভাবে|আটকে)|ফরমালিন|(?:ডেভেলপার|ফ্ল্যাট)[^।?!]{0,60}বন্ধক|ওজনে\\s*কম|(?:কারখানা|ফ্যাক্টরি|গার্মেন্টস|মেশিন)[^।?!]{0,40}(?:কেটে|আঙুল|আহত|পুড়ে)');
const MONEY_DEMAND = re('demand\\w*|wants?|chay|chaiche|chaitese|chaise|dabi|dite\\s*hobe|ask\\w*', 'চাইছে|চাচ্ছে|চায়|দাবি|দিতে\\s*হবে|চেয়েছে|চাইতেছে');
const MONEY_LENT = re("(?:pawna|paona|paowna)(?:\\s*taka)?|(?:taka|money)\\s*aday|lent|(?:gave|given)\\s+(?:\\w+\\s+){0,4}loan|borrowed\\s+(?:money\\s+)?from\\s+me|borrowed|owes?\\s+me|(?:dhar|dhaar|udhar|haolat|hawlat|karjo)\\s*(?:di\\w*|ni\\w*|er)?|pay(?:ing)?\\s+(?:me\\s+)?back|paona", '‹ধার|ধারে|ধারের›|কর্জ|হাওলাত|পাওনা');

const RELATIONSHIP = re('(?:physical|sexual)\\s+(?:relation\\w*|contact)|(?:sharirik|sharerik|shorirer)\\s*(?:somporko|shomporko)|(?:somporko|shomporko)\\s*kor\\w*|slept\\s+with|sex', 'শারীরিক\\s*সম্পর্ক|সম্পর্ক\\s*(?:করে|কর)|বিয়ের\\s*প্রলোভন');
const KEEPS_ALL = re('(?:nijera|eka|sob|shob)\\s*(?:\\w+\\s+){0,2}(?:rakh\\w*|niye\\w*|nise|khacche|khay|vog\\w*)|(?:pay|pabe|paba)\\s*(?:na|ki)|kept\\s+(?:all|everything)|took\\s+(?:all|everything)|sold\\s+(?:all|it|our)', '(?:নিজেরা|একা|সব)[^।?!]{0,25}(?:রেখে|নিয়ে|ভোগ|খাচ্ছে|দখল|লিখে)|পাব(?:ে|ো)?|পায়\\s*না|বঞ্চিত|বেচে|বিক্রি');
const SAYS_PARENT = re('ami\\s*(?:tar|or|oder)?\\s*(?:ma|baba)|(?:i\\s+am|i\'m)\\s+(?:his|her|their|the)\\s+(?:mother|father)', 'আমি\\s*(?:তার|ওর|ওদের)?\\s*(?:মা|বাবা)');
const WANTS_DIVORCE_AS_WOMAN = re('ami\\s*(?:ekjon\\s*)?(?:meye|mohila|nari|stri|bou)|as\\s+a\\s+(?:woman|wife)', 'আমি\\s*(?:একজন\\s*)?(?:মেয়ে|মহিলা|নারী|স্ত্রী)');

/** A husband asking for money or goods after the wedding is a dowry demand, whether or not the word is used. */
export function familyDemandsMoney(text: string): boolean {
  const { c, x } = M(text.normalize('NFC'));
  return c('husband', 'marry', 'takeMoney') && MONEY_DEMAND.test(text.normalize('NFC')) && !c('dower') && !c('divorce') && !x('again2');
}

/** Dower and maintenance asked for together: the family template in workflow.ts answers both. */
const UPKEEP_NAMED = re('maintenance|khoroch|khorposh|[bv]h?oron\\s*poshon', 'ভরণ|খরচ|খোরপোষ|খোরপোশ');

const RULES: Rule[] = [
  ['rape', ({ x }, t) => x('rape') && !/publish|media|প্রকাশ|গণমাধ্যম|সংবাদ/iu.test(t)],
  ['marriage_promise', ({ c }, t) => c('marry') && RELATIONSHIP.test(t) && !c('husband') && !c('wife')],
  // Private pictures or videos used as a weapon: the intimate-image template.
  [hint('blackmail'), ({ c, x }, t) => BLACKMAIL.test(t) || (c('photo') && x('leak') && !x('fakeId') && !/survivor|publish|gonomaddhom|গণমাধ্যম/iu.test(t))],

  // Police and cases
  ['false_case', (_, t) => FALSE_CASE.test(t)],
  ['gd_refused', ({ c, x }, t) => c('police') && x('refuseTake', 'record') && !/kidnap|abduct|opohoron|dhore\s*niye|tule\s*niye|নারী\s*ও\s*শিশু|অপহরণ|ধরে\s*নিয়ে|তুলে\s*নিয়ে/iu.test(t)],
  [hint('arrest'), ({ c, x }) => x('arrested') && c('police')],

  // Marriage and family, narrow to wide
  ['child_marriage', ({ c, x }, t) => (c('marry') && x('under18')) || /child\s*marriage|ball?[oy]+\s*(?:bi|bibaho)|বাল্য\s*বি/iu.test(t)],
  ['husband_absent', ({ c, x }, t) => c('husband') && x('noContact') && (x('years') || c('marry') || c('divorce')) && !(x('again2') && !/নিখোঁজ|nikhoj|nikhonj|missing|(?:আমি|ami|can i)[^।?]{0,40}(?:বিয়ে|biye|marry|remarry)/iu.test(t)) && !c('hindu')],
  ['runaway_wife', ({ c, x }) => c('wife') && !c('husband') && x('leftWith') && !c('threat') && !c('takeMoney')],
  ['love_marriage', ({ c, x }) => x('selfMarried') && (c('threat') || c('case_') || (x('family') && x('beat'))) && !x('again2')],
  ['hindu_daughter', ({ c }) => c('hindu') && (c('sister') || c('parent') || c('child')) && (c('share') || c('land'))],
  ['hindu_wife', ({ c, x }) => c('hindu') && ((c('wife') || c('husband')) && x('live') || c('divorce'))],
  ['orphan_grandchild', ({ c, x }) => x('grandpa', 'before') && c('died') && (c('parent') || c('child'))],
  ['nominee', ({ c, x }, t) => !/\bg?pf\b|provident|pension|জিপিএফ|ভবিষ্য|প্রভিডেন্ট|পেনশন/iu.test(t) && (x('nominee') || (c('died', 'takeMoney') && x('bank') && !x('gone')))],
  ['hindu_widow', ({ c }, t) => c('hindu', 'died') && (c('husband') || c('wife') || /widow|বিধবা|bidhoba/iu.test(t)) && !c('sister')],
  ['widow_out', ({ c, x }) => c('husband', 'died') && (x('inlaws') || c('throwOut') || c('share') || c('land') || c('notGive'))],
  // Violence or dowry is answered with protection first, by its own template.
  [hint('family_violence'), ({ c, x }, t) => DOWRY.test(t) || ((c('husband') || x('inlaws')) && x('beat')) || /domestic\s+(?:violence|abuse)|পারিবারিক\s*(?:নির্যাতন|সহিংসতা)/iu.test(t) || familyDemandsMoney(t)],
  ['second_wife', ({ c, x }) => c('husband') && x('again2')],
  ['wife_divorce', ({ c, x }, t) => c('divorce') && (x('wifeSide') || WANTS_DIVORCE_AS_WOMAN.test(t)) && !c('dower')],
  ['dower', ({ c }, t) => c('dower') && !UPKEEP_NAMED.test(t) && !(c('wife') && !c('husband'))],
  ['custody', ({ c, x }, t) => x('custody') && !/adopt|দত্তক|dottok/iu.test(t) && c('child') && !x('missing') && !c('land') && !c('dower')],
  ['talaq_procedure', ({ c, x }) => c('divorce') && x('verbal')],
  ['maintenance', ({ c, x }) => !c('dower') && (c('husband') || (c('child') && c('divorce'))) && x('upkeep') && !c('threat')],
  ['parents_neglect', ({ c, x }, t) => x('offspring', 'oldParentHelp') && (x('oldSelf') || SAYS_PARENT.test(t)) && !c('husband') && (!c('wife') || SAYS_PARENT.test(t)) && !c('share') && !c('land') && !x('missing') && !c('work') && !x('doctor') && !c('landlord') && !x('abroad')],

  // Inheritance and land
  ['fake_deed', ({ x }) => x('forged', 'deed')],
  ['heba_one_son', ({ c, x }, t) => (c('parent') || /মা অসুস্থ|মায়ের/u.test(t)) && x('gifted') && (x('toOne') || c('brother')) && !x('forged')],
  ['mutation', ({ x }, t) => x('mutation') && !/hill|headman|পার্বত্য|হেডম্যান/iu.test(t)],
  ['khatian_error', ({ x }, t) => x('record2', 'wrongName') && !CERTIFICATE.test(t)],
  ['flat_delay', ({ c, x }, t) => (x('flat') || c('land') || /housing|হাউজিং|আবাসন/iu.test(t)) && x('developer') && (c('notGive') || /delay|late|refund|cancel|fail|hand|ফেরত|দেরি|সময়|বন্ধ|handover/iu.test(t)) && !/mortgage|layout|বন্ধক|নকশা/iu.test(t) || (x('flat', 'bought') && !c('landlord') && !x('mutation') && !/mortgage|বন্ধক/iu.test(t))],
  ['baina', ({ c, x }) => x('baina') && !c('landlord')],
  ['seller_possession', ({ c, x }, t) => c('land') && x('bought', 'possession') && (c('notGive') || x('refuseTake') || /charche na|ছাড়ছে না|ছাড়ে না/iu.test(t)) && !c('brother') && !c('landlord')],
  ['path_blocked', ({ c, x }, t) => x('path', 'blockWay') && !/locked|confine|inside\s+a\s+room/iu.test(t) && !x('snatched') && !c('online') && !x('beat') && !c('phone')],
  ['sister_share', ({ c }, t) => !CERTIFICATE.test(t) && c('land', 'parent') && (c('brother') || c('sister')) && (c('notGive') || c('share') || KEEPS_ALL.test(t)) && !c('hindu')],
  ['sister_share', ({ c, x }, t) => !CERTIFICATE.test(t) && (c('brother') || c('sister')) && (c('land') || c('share')) && (c('notGive') || c('share') || (c('brother') && KEEPS_ALL.test(t))) && !c('hindu') && !x('bought') && !x('arrested')],
  ['boundary', ({ c, x }, t) => x('boundary') && !x('defame') && (c('land') || c('neighbour') || /simana|সীমানা|boundar/iu.test(t)) && !x('path') && !(x('grab') && !c('neighbour') && !/simana|সীমানা|boundar/iu.test(t))],

  // Renting
  ['rent_increase', ({ c, x }) => c('landlord') && x('rentUp')],
  [hint('rent_advance'), ({ c, x }, t) => c('landlord') && x('advance') && (/return|ferot|refund|back|ফেরত/iu.test(t) || (c('notGive') && !/receipt|রসিদ|rosid/iu.test(t)))],
  [hint('eviction'), ({ c, x }) => c('landlord') && x('leaveHome')],
  ['land_grab', ({ c, x }, t) => c('land') && x('grab') && !c('landlord') && !/soil|mati\b[^.?!]{0,30}k[ae]t|(?:মাটি|বালু)[^।?!]{0,30}(?:কাট|কেটে)|টপসয়েল/iu.test(t)],

  [hint('termination'), ({ c, x }) => x('fired') && !c('takeMoney') && !c('husband') && !c('landlord')],

  // Money
  ['cheque', ({ x }) => x('cheque')],
  ['gambling', ({ x }) => x('gamble')],
  ['wrong_number', ({ x }) => x('wrongNo', 'sent') && !x('doctor') && !x('record2')],
  ['bank_money', ({ c, x }, t) => x('bank', 'gone') && !/mortgage|বন্ধক/iu.test(t) && !c('died') && !x('mfs') && !x('job') && !x('lost')],
  [hint('mfs'), ({ c, x }, t) => x('mfs') && (x('gone') || c('cheat')) && !x('goods') && !x('job') && !x('invest') && !x('abroad') && !x('lost') && !/\bsims?\b|সিম/iu.test(t)],
  ['overseas_broker', ({ c, x }) => x('abroad') && (c('cheat') || c('notGive') || (c('takeMoney') && (x('broker') || x('jobPromise'))))],
  ['scam', ({ c, x }) => x('job', 'jobPromise') && c('takeMoney') && !x('fired')],
  ['scam', ({ c, x }, t) => x('invest') && (c('cheat') || (c('takeMoney') && /niye|nise|took|taken|নিয়ে|নিয়েছে/iu.test(t))) && !x('partner') && !x('bank')],
  ['partner_cheat', ({ c, x }) => x('partner') && c('cheat')],
  ['debt_harassment', ({ x }) => x('lender', 'harassAct') && !x('job')],
  ['loan_shark', ({ c, x }, t) => x('interest') && (x('loan') || c('takeMoney') || /mohajon|dadon|(?:sud|shud)\s*di|মহাজন|দাদন|সুদ\s*(?:দি|টান)/iu.test(t)) && !x('bank') && !/insurance|বীমা|বিমা/iu.test(t)],
  ['friend_loan', ({ c, x }, t) => MONEY_LENT.test(t) && (c('notGive') || /back|ferot|aday|kivabe|ফেরত|কীভাবে|কিভাবে|আদায়|recover/iu.test(t)) && !c('work') && !c('dower') && !x('bank')],
  ['extortion', ({ x }) => x('extort')],

  // Buying things
  ['maternity', ({ x }, t) => x('maternity') && (x('workRight') || PERMISSION_ASK.test(t))],
  ['bad_food', ({ x }) => x('foodPlace', 'foodBad') && !x('expired')],
  ['expired', ({ x }, t) => x('expired') && (x('shop') || x('goods') || x('foodPlace') || x('doctor') || /medicine|juice|oshudh|khabar/iu.test(t))],
  ['overcharge', ({ c, x }) => x('price', 'shop') && !c('landlord') && !x('interest') && !c('work')],
  ['online_shop', ({ c, x }, t) => c('online') && (x('goods') || c('takeMoney')) && (c('notGive') || c('cheat')) && !x('hacked') && !c('photo') && !c('threat') && !/tribunal|ট্রাইব্যুনাল/iu.test(t)],

  // Accounts and reputation
  ['fb_hacked', ({ x }) => x('hacked', 'account') && !x('mfs') && !x('bank')],
  ['fake_id', ({ c, x }) => x('fakeId') && !(c('message') && (x('sexual') || c('annoy')))],
  ['defamation', ({ c, x }) => x('defame') && !c('case_') && !((c('phone') || c('message')) && !c('online')) && !x('street', 'boys', 'tease')],

  // Health and roads
  ['wrong_treatment', ({ x }) => x('doctor', 'wrong') && !x('crash')],
  ['road_accident', ({ x }) => x('vehicle', 'crash')],

  // Harassment, threats and violence
  [hint('office_harassment'), ({ x }) => x('sexual', 'workplace')],
  [hint('snatching'), ({ x }) => x('snatched')],
  ['phone_threat', ({ c, x }, t) => c('threat') && (c('phone') || c('message') || (x('unknownNo') && /number|nombor|নম্বর|নাম্বার/iu.test(t)))],
  ['threat', ({ c, x }, t) => c('threat') && !c('work') && !c('landlord') && !(x('beat') && !/felbe|ফেল/iu.test(t))],
  [hint('street_harassment'), ({ x }) => x('street', 'tease', 'boys') && !x('mfs')],
  ['phone_abuse', ({ c }) => (c('phone') || (c('message') && !c('online'))) && (c('annoy') || c('abuse') || c('again')) && !c('work')],
  ['home_theft', ({ x }, t) => x('steal', 'home') && !/\b(?:dokan\w*|shops?|stores?)\b|দোকান/iu.test(t)],
  ['found_item', ({ x }) => x('found') && !x('foodPlace')],
  ['missing_person', ({ x }) => x('missing', 'person')],
  ['lost_item', ({ x }) => x('lost', 'thing') && !x('steal') && !x('gamble')],
  ['noise', ({ x }) => x('noise')],
  ['beating', ({ c, x }, t) => x('beat') && !c('work') && !x('vehicle') && !c('police') && !/\bacid\b|sexual\s+assault|will\s+(?:attack|hit|beat)|এসিড|অ্যাসিড/iu.test(t)],
  ['verbal_abuse', ({ c }, t) => c('abuse') && !c('work') && !(c('online') && c('message')) && !/mental|patient|safeguard/iu.test(t)],
];

/** workflow.ts answers a kidnapping first, whatever else the message says. */
const KIDNAPPED = re('kidnap\\w*|abduct\\w*|opohoron|keu\\s+[^.?!]{0,20}(?:dhore|tule)\\s*niye', 'অপহরণ|(?:কেউ|কারা)[^।?!]{0,20}(?:ধরে|তুলে)\\s*নিয়ে');
const FIRM = new Set<EverydayHint>(['eviction', 'rent_advance', 'termination']);
const SURE = 0.5;
const LIKELY = 0.28;

/** The everyday problem this message describes, or null. */
export function matchEveryday(text: string, inConversation = false): EverydayMatch {
  const t = text.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  if (!t || TECHNICAL.test(t) || KIDNAPPED.test(t)) return null;
  // A lent laptop or bike that is kept is no theft from a home, which is the nearest thing the classifier knows.
  if (lexiconConcepts(t).includes('borrowed thing not returned')) return { id: 'lent_thing' };
  // A confident reading of the whole message beats a keyword; a keyword beats an unsure reading.
  const read = classifyEveryday(t);
  const target = (min: number): EverydayMatch =>
    read.target === 'none' || read.p < min ? null : read.target.startsWith('~') ? { hint: read.target.slice(1) as EverydayHint } : { id: read.target };
  const m = M(t);
  // Two family matters asked together: the template in workflow.ts answers both.
  if (m.c('dower') && (UPKEEP_NAMED.test(t) || m.x('custody') || /বাচ্চা কার|bacca kar|bachcha kar/iu.test(t))) return null;
  const rule = RULES.find(([, when]) => when(m, t))?.[0];
  const ruled: EverydayMatch = !rule ? null : typeof rule === 'string' ? { id: rule } : rule;
  // "My landlord wants to evict me" and "I was fired" say it outright.
  if (ruled && 'hint' in ruled && FIRM.has(ruled.hint)) return ruled;
  const sure = target(SURE);
  // The same threat, but by phone: the narrower answer says how to trace the number.
  if (sure && !('id' in sure && sure.id === 'threat' && (m.c('phone') || m.c('message')))) return sure;
  if (ruled) return ruled;
  // Mid-conversation a short message ("what if they refuse?") must not start a new subject on a guess.
  return inConversation ? null : target(LIKELY);
}

const PROVISION = new Map(provisions.map((p) => [p.id, p]));

/** The sections an everyday answer leads with, for the model to read first. */
export function everydaySources(text: string): Provision[] | null {
  const match = matchEveryday(text);
  if (!match || !('id' in match)) return null;
  const entry = EVERYDAY[match.id];
  return entry.lead.map((id) => PROVISION.get(id)).filter((p): p is Provision => Boolean(p));
}

const OFFICE: Record<Office, string> = {
  police: policeGdOffice.id,
  legalAid: nationalLegalAid.id,
  consumer: dncrpOffice.id,
  labour: difeOffice.id,
  women: womenChildHelpline.id,
};

/** "দণ্ডবিধি (ধারা ৪২০)" for the sections the answer leads with. */
function heading(entry: EverydayAnswer, bn: boolean): string {
  return entry.lead
    .map((id) => PROVISION.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => (bn ? p.act.bn : p.act.en) + ' (' + p.section + ')')
    .join(bn ? ' ও ' : '; ');
}

/** [Bangla name, English name, details still needed (Bangla), (English)] */
const DRAFT: Record<EverydayDraft, [string, string, string[], string[]]> = {
  gd: ['থানায় জিডির আবেদন', 'a General Diary (GD) application', ['আপনার নাম, ঠিকানা ও ফোন নম্বর', 'ঘটনার তারিখ, সময় ও জায়গা', 'থানার নাম'], ['Your name, address and phone number', 'Date, time and place of the incident', 'Name of the police station']],
  dncrp: ['ভোক্তা অধিকার অধিদপ্তরে অভিযোগ', 'a complaint to the consumer rights directorate (DNCRP)', ['বিক্রেতার নাম ও ঠিকানা', 'কেনার তারিখ ও দাম', 'রসিদ বা পেমেন্টের প্রমাণ'], ['Seller’s name and address', 'Date and price of the purchase', 'Receipt or proof of payment']],
  dife: ['শ্রম পরিদর্শকের কাছে অভিযোগ', 'a complaint to the labour inspector (DIFE)', ['প্রতিষ্ঠানের নাম ও ঠিকানা', 'আপনার পদ ও যোগদানের তারিখ'], ['Name and address of the workplace', 'Your post and joining date']],
  cheque_dishonour: ['চেক ডিজঅনারের নোটিশ', 'a cheque dishonour notice', ['চেকের নম্বর, তারিখ ও টাকার পরিমাণ', 'ব্যাংক যেদিন চেক ফেরত দিয়েছে'], ['Cheque number, date and amount', 'The day the bank returned it']],
  family_maintenance: ['পারিবারিক আদালতের আবেদন', 'a family court application', ['বিয়ের তারিখ ও কাবিননামা', 'সন্তানদের নাম ও বয়স', 'কত দিন বা কত টাকা বাকি'], ['Marriage date and kabinnama', 'Names and ages of the children', 'How long or how much is unpaid']],
  land_mutation: ['নামজারির আবেদন', 'a mutation application', ['জমির মৌজা, খতিয়ান ও দাগ নম্বর', 'দলিল বা ওয়ারিশ সনদ'], ['Mouza, khatian and plot number', 'Deed or heirship certificate']],
  land_crime_complaint: ['ভূমি অপরাধের অভিযোগ', 'a land crime complaint', ['জমির মৌজা, খতিয়ান ও দাগ নম্বর', 'কে, কবে, কী করেছে'], ['Mouza, khatian and plot number', 'Who did what, and when']],
  possession_recovery: ['জমির দখল ফেরতের আবেদন', 'an application to recover possession', ['জমির মৌজা, খতিয়ান ও দাগ নম্বর', 'যেদিন দখল হারিয়েছেন'], ['Mouza, khatian and plot number', 'The day you lost possession']],
  bail_petition: ['জামিনের আবেদন', 'a bail application', ['মামলার নম্বর, থানা ও ধারা', 'আসামির নাম ও ঠিকানা'], ['Case number, police station and sections', 'Name and address of the accused']],
};

/** The one document this answer offers to prepare. */
function draftOffer(type: EverydayDraft, title: string, bn: boolean): DraftOffer {
  const [nameBn, nameEn, missingBn, missingEn] = DRAFT[type];
  return {
    prompt: bn ? `চাইলে আমি ${nameBn} লিখে দিতে পারি। লিখব?` : `I can write ${nameEn} for you. Shall I?`,
    documentType: type,
    documentTitle: bn ? `${nameBn}: ${title}` : `${nameEn}: ${title}`,
    description: bn ? 'আপনার কথাগুলো গুছিয়ে একটা খসড়া হবে; জমা দেওয়ার আগে মিলিয়ে নেবেন।' : 'A draft in your own words, for you to check before you submit it.',
    missingDetails: bn ? missingBn : missingEn,
  };
}

export function everydayWorkflow(
  id: string,
  request: AnswerRequest,
  mode: ExecutionMode,
  bn: boolean,
  facts: FactValue[],
  sourcePackVersion: string
): AnswerResult {
  const entry = EVERYDAY[id];
  const text = bn ? entry.bn : entry.en;
  const checklist = entry.steps.map(([b, e, sourceIds, office], i) => ({
    id: `step-${id}-${i + 1}`,
    text: bn ? b : e,
    sourceIds,
    ...(office ? { officeId: OFFICE[office] } : {}),
  }));
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...facts,
      { fieldId: 'issue_type', value: entry.issue, status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [{ text: text.meaning, sourceIds: entry.lead }],
    limitations: [
      ...(entry.limit ? [entry.limit[bn ? 0 : 1]] : []),
      bn
        ? 'এটি প্রস্তুতির জন্য তথ্য, আইনজীবীর পরামর্শ বা আদালতের আদেশ নয়।'
        : 'This is information to help you prepare, not a lawyer’s advice or a court order.',
    ],
    sourcePackVersion,
    allowedDraftOptions: entry.drafts || [],
    ...(entry.drafts?.length ? { draftOffer: draftOffer(entry.drafts[0], text.title, bn) } : {}),
    problemSummary: { identifiedIssue: text.title, understanding: text.understanding, additionalInfoNeeded: [] },
    plainLanguageExplanation: {
      heading: heading(entry, bn),
      meaning: text.meaning,
      userRightsAndOptions: [],
      whatToDoNext: checklist[0].text,
    },
  };
}

/**
 * Small talk or a non-legal request. "The neighbours play loud songs all night" names a song, but it is a problem we
 * answer. Kept here, not in followup.ts: browser components import that file and must not pull in the law corpus.
 */
export function isSmallTalk(text: string): boolean {
  return isGeneralOrIrrelevantQuery(text) && !matchEveryday(text);
}
