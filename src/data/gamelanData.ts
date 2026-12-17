import { TuningSystem } from '../audio/gamelanAudio';

export interface GamelanInstrumentInfo {
  id: string;
  name: string;
  javaneseRole: string;
  family: 'Balungan' | 'Colotomic' | 'Elaboration' | 'Rhythm';
  imagePath?: string;
  svgType?: 'kenong' | 'gender' | 'gambang' | 'rebab';
  materials: string;
  origin: string;
  summary: string;
  musicalFunction: string;
  playingTechnique: string;
  demoVoice: 'saron' | 'bonang' | 'kenong' | 'gong' | 'gender' | 'gambang' | 'kendang_dung' | 'kempul';
  demoFreq: number;
}

export interface GendhingStep {
  beat: number;
  balunganNote?: string; // cipher like '1', '2', '3', '5', '6', '1̇'
  bonangNote?: string;
  kenong?: string;
  kempul?: string;
  kethuk?: boolean;
  gong?: boolean;
  kendang?: 'kendang_dung' | 'kendang_tak' | 'kendang_tong' | 'kendang_ket';
}

export interface TraditionalGendhing {
  id: string;
  title: string;
  form: string;
  tuning: TuningSystem;
  pathet: string;
  defaultBpm: number;
  description: string;
  steps: GendhingStep[];
}

export interface HistoryMilestone {
  era: string;
  title: string;
  location: string;
  detail: string;
}

export interface RegionalStyle {
  id: string;
  name: string;
  region: string;
  character: string;
  signatureInstruments: string;
  tuningPreference: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  region: string;
  yearContext: string;
  imagePath?: string;
  artworkVariant?: 'pandai' | 'voyager';
  caption: string;
  curatorialNote: string;
  previewVoice: 'gong' | 'bonang' | 'saron' | 'gender';
  previewTuning: TuningSystem;
}

export interface QuizQuestion {
  id: string;
  category: 'History' | 'Instruments' | 'Scales & Rhythm' | 'Ear Training';
  prompt: string;
  audioCue?: {
    label: string;
    type: 'instrument' | 'scale';
    voice?: 'saron' | 'gong' | 'kendang_dung' | 'gambang' | 'bonang';
    tuning?: TuningSystem;
    freqHz?: number;
  };
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const INSTRUMENTS_DATA: GamelanInstrumentInfo[] = [
  {
    id: 'saron-barung',
    name: 'Saron Barung',
    javaneseRole: 'Pemangku Lagu (Core Melody)',
    family: 'Balungan',
    imagePath: '/src/assets/images/instrument_saron_metallophone_1797518360966.jpg',
    materials: 'Hand-forged gangsa bronze keys over a carved teakwood resonator trough (rancakan)',
    origin: 'Central & East Java (8th-century Borobudur reliefs)',
    summary:
      'A medium-register bronze metallophone with seven thick, slightly convex keys struck with a wooden mallet (tabuh). Together with the lower Demung and higher Peking, it voices the skeletal balungan melody.',
    musicalFunction:
      'Carries the central melodic outline (balungan) beat by beat, anchoring the entire ensemble around the colotomic gong cycle.',
    playingTechnique:
      'The player strikes each key with the right hand while simultaneously damping (mencet) the previously sounded key with the left thumb and forefinger so notes remain crisp and distinct.',
    demoVoice: 'saron',
    demoFreq: 348.5,
  },
  {
    id: 'gong-ageng',
    name: 'Gong Ageng & Kempul',
    javaneseRole: 'Pamurba Irama (Cycle Anchor)',
    family: 'Colotomic',
    imagePath: '/src/assets/images/instrument_gong_ageng_1797518358437.jpg',
    materials: 'Hammered bronze alloy (10 parts copper, 3 parts tin) suspended on an ornate gayor frame',
    origin: 'Royal Javanese & Balinese courts',
    summary:
      'The largest and most revered bronze instrument in the gamelan. Measuring up to 100 cm in diameter, Gong Ageng is never damped and produces low, shimmering waves of sound called ombak.',
    musicalFunction:
      'Marks the end and rebirth of every major musical cycle (gongan). Kempul, smaller hanging gongs, punctuate intermediate subdivisions within the cycle.',
    playingTechnique:
      'Struck gently on the raised central boss (pencu) with a heavily padded spherical beater (tabuh gong) to allow its deep fundamental and ombak beating to bloom gradually.',
    demoVoice: 'gong',
    demoFreq: 58.5,
  },
  {
    id: 'kendang',
    name: 'Kendang Ageng & Ciblon',
    javaneseRole: 'Pamurba Irama (Conductor)',
    family: 'Rhythm',
    imagePath: '/src/assets/images/instrument_kendang_drums_1797518361194.jpg',
    materials: 'Hollowed jackfruit wood (nangka) barrel, water-buffalo rawhide heads, rattan lacing',
    origin: 'Nusantara Archipelago (Java, Bali, Sunda)',
    summary:
      'Double-headed asymmetrical barrel drums played by hand across the lap or on a low wooden cradle. Far more than timekeeping, the kendang serves as the ensemble conductor.',
    musicalFunction:
      'Signals tempo changes (irama shifts), dramatic stops (suwuk), transitions between sections, and intricate rhythmic dialogues with traditional dance or wayang puppetry.',
    playingTechnique:
      'Musicians produce distinct pitched and unpitched strokes—deep resonant "dung" on the large head, sharp "tak" slap on the small head, and rolling "tong" rim tones.',
    demoVoice: 'kendang_dung',
    demoFreq: 145,
  },
  {
    id: 'bonang-barung',
    name: 'Bonang Barung',
    javaneseRole: 'Pamurba Lagu (Melodic Leader)',
    family: 'Elaboration',
    imagePath: '/src/assets/images/instrument_bonang_kettles_1797518360225.jpg',
    materials: '10 to 14 bossed bronze kettle gongs resting on braided cords in a carved teak frame',
    origin: 'Java & Madura (popularized in 16th-century Demak)',
    summary:
      'Two horizontal rows of small bossed bronze kettle pots spanning two octaves. Its bright, singing resonance allows it to cue melodies before the saron section enters.',
    musicalFunction:
      'Leads melodic introductions (buka), anticipates upcoming balungan pitches using interlocking pipilan patterns, and ornaments sustained tones with octaves (gembyangan).',
    playingTechnique:
      'Played with two cord-wrapped wooden beaters held one in each hand, striking the central bosses in rapid alternating or simultaneous octave strokes.',
    demoVoice: 'bonang',
    demoFreq: 398,
  },
  {
    id: 'kenong-kethuk',
    name: 'Kenong & Kethuk',
    javaneseRole: 'Colotomic Punctuation',
    family: 'Colotomic',
    svgType: 'kenong',
    materials: 'Deep-rimmed horizontal bronze kettle gongs seated on crossed cords in teak boxes',
    origin: 'Central Java & East Java',
    summary:
      'Large horizontal kettle gongs tuned to specific scale degrees. Kenong possesses a deep, soaring bell-like resonance, while the smaller, flatter Kethuk gives a short, woody "thuk" pulse.',
    musicalFunction:
      'Divides each gong cycle into four-beat phrases (gatra). Kenong marks the end of each gatra, while Kethuk provides steady syncopated or off-beat structural ticks.',
    playingTechnique:
      'Kenong is struck cleanly on its raised boss and left to ring freely, whereas Kethuk is often muted immediately with the mallet tip for a dry, percussive timbre.',
    demoVoice: 'kenong',
    demoFreq: 348.5,
  },
  {
    id: 'gender-barung',
    name: 'Gender Barung',
    javaneseRole: 'Soft Melodic Elaboration',
    family: 'Elaboration',
    svgType: 'gender',
    materials: '14 thin bronze keys suspended by cords over tuned bamboo or zinc tube resonators',
    origin: 'Central Java & Bali (Gender Wayang)',
    summary:
      'An expressive, shimmering instrument whose thin bronze bars hang above cylindrical tube resonators that amplify the fundamental pitch with haunting warmth.',
    musicalFunction:
      'Weaves continuous, two-handed polyphonic counterpoint (cengkok) that bridges the vocalists, rebab, and structural melody.',
    playingTechnique:
      'Requires exceptional coordination: two disc-shaped padded mallets strike independent left- and right-hand lines while the wrists and palms simultaneously damp previous keys.',
    demoVoice: 'gender',
    demoFreq: 303.5,
  },
  {
    id: 'gambang-kayu',
    name: 'Gambang Kayu',
    javaneseRole: 'Cascading Wood Timbre',
    family: 'Elaboration',
    svgType: 'gambang',
    materials: '18 to 21 graduated ironwood (ulin) or teak keys over a boat-shaped wooden resonator',
    origin: 'Ancient Southeast Asian xylophone lineage',
    summary:
      'The sole wooden percussion bar instrument in the Javanese gamelan, covering nearly four octaves with a crisp, warm, rain-like acoustic texture.',
    musicalFunction:
      'Adds rapid cascading sixteenth-note flourishes and octave runs that cushion the bronze ensemble without overpowering the vocalists.',
    playingTechnique:
      'Played with two long, flexible horn-shafted mallets tipped with felt discs, executing brisk parallel octaves and syncopated ornamental patterns.',
    demoVoice: 'gambang',
    demoFreq: 400.5,
  },
  {
    id: 'rebab-suling',
    name: 'Rebab & Suling',
    javaneseRole: 'Lyrical Intonation Guide',
    family: 'Elaboration',
    svgType: 'rebab',
    materials: 'Heart-shaped wood & parchment two-string spike fiddle; end-blown bamboo ring flute',
    origin: 'Maritime Silk Road & Sundanese/Javanese Synthesis',
    summary:
      'The lyrical voices of the soft-playing ensemble (garap alus). Rebab guides pitch inflection and vocalists, while the bamboo suling floats airy melodic phrases above the bronze.',
    musicalFunction:
      'Establishes subtle microtonal flavor (pathet) and bridges rhythmic beats with continuous, breathing, vocal-like phrasing.',
    playingTechnique:
      'Rebab is bowed vertically with a loose horsehair bow whose tension is adjusted by the player’s fingers; Suling uses a thin rattan collar around the mouthpiece.',
    demoVoice: 'gender',
    demoFreq: 460.0,
  },
];

export const REPERTOIRE_GENDHING: TraditionalGendhing[] = [
  {
    id: 'puspawarna',
    title: 'Ketawang Puspawarna',
    form: 'Ketawang (16-beat cycle)',
    tuning: 'slendro',
    pathet: 'Sléndro Manyura',
    defaultBpm: 74,
    description:
      'Composed by Prince Mangkunegara IV in Surakarta, this serene masterpiece ("Kinds of Flowers") was selected in 1977 for the NASA Voyager Golden Record as a greeting of Earth’s music to the cosmos.',
    steps: [
      { beat: 1, balunganNote: '2', bonangNote: '2', kethuk: true, kendang: 'kendang_tak' },
      { beat: 2, balunganNote: '3', bonangNote: '3', kendang: 'kendang_dung' },
      { beat: 3, balunganNote: '2', bonangNote: '2', kethuk: true },
      { beat: 4, balunganNote: '1', bonangNote: '1', kendang: 'kendang_tong' },
      { beat: 5, balunganNote: '2', bonangNote: '2', kethuk: true },
      { beat: 6, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tak' },
      { beat: 7, balunganNote: '2', bonangNote: '2', kethuk: true },
      { beat: 8, balunganNote: '6', bonangNote: '6', kenong: '6', kendang: 'kendang_dung' },
      { beat: 9, balunganNote: '5', bonangNote: '5', kethuk: true },
      { beat: 10, balunganNote: '6', bonangNote: '6', kempul: '6', kendang: 'kendang_tak' },
      { beat: 11, balunganNote: '5', bonangNote: '5', kethuk: true },
      { beat: 12, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tong' },
      { beat: 13, balunganNote: '2', bonangNote: '2', kethuk: true },
      { beat: 14, balunganNote: '3', bonangNote: '3', kempul: '3', kendang: 'kendang_tak' },
      { beat: 15, balunganNote: '2', bonangNote: '2', kethuk: true },
      { beat: 16, balunganNote: '1', bonangNote: '1', kenong: '1', gong: true, kendang: 'kendang_dung' },
    ],
  },
  {
    id: 'ricik-ricik',
    title: 'Lancaran Ricik-Ricik',
    form: 'Lancaran (16-beat brisk cycle)',
    tuning: 'slendro',
    pathet: 'Sléndro Manyura',
    defaultBpm: 108,
    description:
      'A lively Banyumas-influenced Lancaran ("Trickling Water") ideal for learning colotomic structure, featuring crisp alternating kempul and kenong strokes.',
    steps: [
      { beat: 1, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tak' },
      { beat: 2, balunganNote: '5', bonangNote: '5', kethuk: true, kendang: 'kendang_tong' },
      { beat: 3, balunganNote: '6', bonangNote: '6', kempul: '6', kendang: 'kendang_tak' },
      { beat: 4, balunganNote: '5', bonangNote: '5', kenong: '5', kendang: 'kendang_dung' },
      { beat: 5, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tak' },
      { beat: 6, balunganNote: '5', bonangNote: '5', kethuk: true, kendang: 'kendang_tong' },
      { beat: 7, balunganNote: '6', bonangNote: '6', kempul: '6', kendang: 'kendang_tak' },
      { beat: 8, balunganNote: '1̇', bonangNote: '1̇', kenong: '1̇', kendang: 'kendang_dung' },
      { beat: 9, balunganNote: '6', bonangNote: '6', kendang: 'kendang_tak' },
      { beat: 10, balunganNote: '5', bonangNote: '5', kethuk: true, kendang: 'kendang_tong' },
      { beat: 11, balunganNote: '3', bonangNote: '3', kempul: '3', kendang: 'kendang_tak' },
      { beat: 12, balunganNote: '2', bonangNote: '2', kenong: '2', kendang: 'kendang_dung' },
      { beat: 13, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tak' },
      { beat: 14, balunganNote: '2', bonangNote: '2', kethuk: true, kendang: 'kendang_tong' },
      { beat: 15, balunganNote: '1', bonangNote: '1', kempul: '1', kendang: 'kendang_tak' },
      { beat: 16, balunganNote: '6', bonangNote: '6', kenong: '6', gong: true, kendang: 'kendang_dung' },
    ],
  },
  {
    id: 'udan-mas',
    title: 'Bubaran Udan Mas',
    form: 'Bubaran (16-beat processional)',
    tuning: 'pelog',
    pathet: 'Pélog Barang',
    defaultBpm: 96,
    description:
      'Known as "Golden Rain", this joyful Pélog Barang closing piece accompanies audiences leaving the pendopo pavilion, showcasing the luminous intervals of the 7-tone Pélog scale.',
    steps: [
      { beat: 1, balunganNote: '7', bonangNote: '7', kendang: 'kendang_tak' },
      { beat: 2, balunganNote: '5', bonangNote: '5', kethuk: true, kendang: 'kendang_tong' },
      { beat: 3, balunganNote: '6', bonangNote: '6', kempul: '6', kendang: 'kendang_tak' },
      { beat: 4, balunganNote: '7', bonangNote: '7', kenong: '7', kendang: 'kendang_dung' },
      { beat: 5, balunganNote: '5', bonangNote: '5', kendang: 'kendang_tak' },
      { beat: 6, balunganNote: '6', bonangNote: '6', kethuk: true, kendang: 'kendang_tong' },
      { beat: 7, balunganNote: '7', bonangNote: '7', kempul: '7', kendang: 'kendang_tak' },
      { beat: 8, balunganNote: '2', bonangNote: '2', kenong: '2', kendang: 'kendang_dung' },
      { beat: 9, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tak' },
      { beat: 10, balunganNote: '2', bonangNote: '2', kethuk: true, kendang: 'kendang_tong' },
      { beat: 11, balunganNote: '7', bonangNote: '7', kempul: '7', kendang: 'kendang_tak' },
      { beat: 12, balunganNote: '6', bonangNote: '6', kenong: '6', kendang: 'kendang_dung' },
      { beat: 13, balunganNote: '5', bonangNote: '5', kendang: 'kendang_tak' },
      { beat: 14, balunganNote: '3', bonangNote: '3', kethuk: true, kendang: 'kendang_tong' },
      { beat: 15, balunganNote: '2', bonangNote: '2', kempul: '2', kendang: 'kendang_tak' },
      { beat: 16, balunganNote: '6', bonangNote: '6', kenong: '6', gong: true, kendang: 'kendang_dung' },
    ],
  },
  {
    id: 'kebyar-cycle',
    title: 'Tabuh Gilak Kebyar',
    form: 'Gilak (8-beat Balinese ostinato)',
    tuning: 'bali',
    pathet: 'Pelog Selisir (Bali)',
    defaultBpm: 124,
    description:
      'An energetic Balinese Gong Kebyar ostinato featuring bright shimmering paired tuning (ombak) and driving syncopated kendang and ceng-ceng accents.',
    steps: [
      { beat: 1, balunganNote: '1', bonangNote: '1', kendang: 'kendang_dung' },
      { beat: 2, balunganNote: '2', bonangNote: '2', kethuk: true, kendang: 'kendang_tak' },
      { beat: 3, balunganNote: '3', bonangNote: '3', kendang: 'kendang_tong' },
      { beat: 4, balunganNote: '5', bonangNote: '5', kenong: '5', kempul: '5', kendang: 'kendang_tak' },
      { beat: 5, balunganNote: '6', bonangNote: '6', kendang: 'kendang_dung' },
      { beat: 6, balunganNote: '5', bonangNote: '5', kethuk: true, kendang: 'kendang_tak' },
      { beat: 7, balunganNote: '3', bonangNote: '3', kempul: '3', kendang: 'kendang_tong' },
      { beat: 8, balunganNote: '1', bonangNote: '1', kenong: '1', gong: true, kendang: 'kendang_dung' },
    ],
  },
];

export const HISTORY_TIMELINE: HistoryMilestone[] = [
  {
    era: '300 BCE – 400 CE',
    title: 'Bronze Casting & Nekara Origins',
    location: 'Nusantara Archipelago',
    detail:
      'Early bronze metallurgy across Southeast Asia produced ceremonial kettledrums (Nekara / Moko), establishing the sacred link between cast bronze resonance, ritual community gatherings, and ancestral acoustic traditions.',
  },
  {
    era: '8th – 9th Century',
    title: 'Borobudur & Prambanan Temple Reliefs',
    location: 'Central Java (Mataram Kingdom)',
    detail:
      'Stone bas-reliefs carved into Borobudur and Prambanan temples depict early ensembles of hanging gongs, metallophones, barrel drums, bamboo flutes, and arched harps—the earliest visual record of proto-gamelan orchestras.',
  },
  {
    era: '13th – 15th Century',
    title: 'Majapahit Court Codification',
    location: 'East Java (Trowulan)',
    detail:
      'Under the Majapahit Empire, bronze ensembles became symbols of royal statecraft and spiritual cosmology, spreading court instruments and performance practices across Bali, Madura, and Lombok.',
  },
  {
    era: '16th Century',
    title: 'Walisongo & Cultural Synthesis',
    location: 'North Coast Java (Demak & Cirebon)',
    detail:
      'Islamic scholars known as the Walisongo—especially Sunan Bonang and Sunan Kalijaga—adapted gamelan instruments, Wayang Kulit shadow theatre, and sacred Sekaten ensembles as bridges of philosophy and community dialogue.',
  },
  {
    era: '18th – 19th Century',
    title: 'Kraton Refinement & Kepatihan Notation',
    location: 'Yogyakarta & Surakarta',
    detail:
      'The royal courts of Surakarta and Yogyakarta developed refined orchestral forms (Gendhing Ageng) and cipher notation (Titilaras Kepatihan) using numbers 1–7 to preserve centuries-old oral compositions.',
  },
  {
    era: '1977 & 2021',
    title: 'Voyager Golden Record & UNESCO Heritage',
    location: 'Global Cultural Legacy',
    detail:
      'In 1977, "Ketawang Puspawarna" was launched into interstellar space aboard NASA’s Voyager Golden Record. In December 2021, UNESCO officially inscribed Indonesian Gamelan on the Representative List of the Intangible Cultural Heritage of Humanity.',
  },
];

export const REGIONAL_STYLES: RegionalStyle[] = [
  {
    id: 'java',
    name: 'Gamelan Jawa (Ageng)',
    region: 'Yogyakarta & Surakarta, Central Java',
    character: 'Meditative, layered, alus (refined)',
    signatureInstruments: 'Saron, Bonang, Gender, Rebab, Bedhug, Gong Ageng',
    tuningPreference: 'Dual Sléndro & Pélog ensembles (Gamelan Sepasang)',
    description:
      'Known for expansive temporal cycles where slow, lyrical vocalists and bowed rebab float serenely over resonant bronze punctuation.',
  },
  {
    id: 'bali',
    name: 'Gamelan Gong Kebyar',
    region: 'Bali',
    character: 'Explosive, virtuosic, shimmering ombak',
    signatureInstruments: 'Gangsa, Reyong, Ceng-ceng, Kendang Cedugan',
    tuningPreference: '5-tone Pélog Selisir with paired pengumbang-pengisep detuning',
    description:
      'Famous for sudden dynamic shifts ("kebyar" means to flare up), lightning-fast interlocking kotekan melodies, and dazzling acoustic shimmer.',
  },
  {
    id: 'sunda',
    name: 'Gamelan Degung Sunda',
    region: 'West Java (Bandung & Priangan)',
    character: 'Intimate, pastoral, fluid',
    signatureInstruments: 'Suling Degung, Bonang Degung, Saron, Jengglong, Kendang',
    tuningPreference: 'Pélog Degung (distinct 5-tone mode)',
    description:
      'Smaller and lighter than Javanese court ensembles, featuring soaring bamboo suling melodies accompanied by deep hanging jengglong gongs.',
  },
  {
    id: 'sekaten',
    name: 'Gamelan Sekaten',
    region: 'Kraton Yogyakarta, Surakarta & Cirebon',
    character: 'Monumental, ceremonial, archaic',
    signatureInstruments: 'Oversized Saron Demung, Bonang Ageng, Bedhug',
    tuningPreference: 'Deep low-pitched Pélog',
    description:
      'Venerated royal heirlooms (Pusaka) played once a year in mosque courtyards during Maulid Nabi celebrations, forged with unusually heavy bronze slabs.',
  },
];

export const CULTURAL_GALLERY: GalleryItem[] = [
  {
    id: 'wayang-kulit',
    title: 'Wayang Kulit All-Night Performance',
    subtitle: 'Shadow Puppet Theatre & Gamelan Accompaniment',
    region: 'Yogyakarta, Central Java',
    yearContext: 'UNESCO Masterpiece Heritage',
    imagePath: '/src/assets/images/gallery_wayang_performance_1797518361225.jpg',
    caption: 'Fig. 1 — Musicians in traditional lurik and batik accompany the dalang (puppet master) from dusk until dawn.',
    curatorialNote:
      'During an eight-hour Wayang Kulit performance, the gamelan ensemble follows every cue from the dalang’s wooden knockers (keprak), shifting seamlessly between serene pathet moods and dramatic battle rhythms.',
    previewVoice: 'gender',
    previewTuning: 'slendro',
  },
  {
    id: 'pendopo-ageng',
    title: 'Kraton Pendopo Ceremonial Ensemble',
    subtitle: 'Architectural Acoustics of Open-Air Teak Pavilions',
    region: 'Surakarta & Yogyakarta',
    yearContext: '18th Century Court Tradition',
    imagePath: '/src/assets/images/hero_gamelan_pendopo_1797518361038.jpg',
    caption: 'Fig. 2 — Carved teak columns and open walls allow low-frequency gong waves to travel gently without harsh echo.',
    curatorialNote:
      'Traditional Javanese pendopo pavilions are deliberately wall-less. The sculpted joglo timber roof acts as an acoustic canopy, cradling the shimmering bronze overtones while letting the deep Gong Ageng breathe.',
    previewVoice: 'gong',
    previewTuning: 'slendro',
  },
  {
    id: 'pandai-gong',
    title: 'Pandai Gong: The Bronze Foundry Craft',
    subtitle: 'Sacred Metallurgy of Copper and Tin (Gangsa)',
    region: 'Bekonang & Klungkung',
    yearContext: 'Living Artisanal Craft',
    artworkVariant: 'pandai',
    caption: 'Fig. 3 — Schematic study of traditional gangsa alloy forging (77% copper, 23% tin) and hammer-tuning.',
    curatorialNote:
      'A master gong-smith (empu) heats glowing bronze discs over charcoal and hammers them in synchronized teams. Because tuning a single gamelan requires shaping thousands of micro-vibrations, smiths historically underwent spiritual fasting before forging a Gong Ageng.',
    previewVoice: 'bonang',
    previewTuning: 'pelog',
  },
  {
    id: 'voyager-record',
    title: 'Puspawarna Aboard Voyager (1977)',
    subtitle: 'Representing Indonesian Soundscapes Beyond the Solar System',
    region: 'Surakarta · Interstellar Archive',
    yearContext: '1977 NASA Voyager Mission',
    artworkVariant: 'voyager',
    caption: 'Fig. 4 — Cipher notation and golden disc profile of Ketawang Puspawarna, recorded at Pura Paku Alaman.',
    curatorialNote:
      'Ethnomusicologist Robert E. Brown recorded K.R.T. Wasitodipuro’s ensemble performing "Ketawang Puspawarna" in Yogyakarta. Carl Sagan’s committee placed it alongside Bach and Beethoven on the Voyager Golden Record as a testament to collective human harmony.',
    previewVoice: 'saron',
    previewTuning: 'slendro',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Scales & Rhythm',
    prompt: 'How many tones per octave does the traditional Javanese Sléndro tuning system contain?',
    options: [
      '5 roughly equidistant tones (1, 2, 3, 5, 6)',
      '7 unequal tones including half-steps (1–7)',
      '12 equal-tempered chromatic semitones',
      '8 diatonic major scale degrees',
    ],
    correctIndex: 0,
    explanation:
      'Laras Sléndro is a five-tone pentatonic tuning (written in Kepatihan cipher notation as 1, 2, 3, 5, 6) with roughly equal intervals between neighboring pitches.',
  },
  {
    id: 'q2',
    category: 'Instruments',
    prompt: 'Which instrument functions as the rhythmic conductor of the gamelan, signaling tempo changes and stops?',
    options: [
      'Saron Barung',
      'Kendang (double-headed barrel drum)',
      'Kenong',
      'Gambang Kayu',
    ],
    correctIndex: 1,
    explanation:
      'The Kendang player leads tempo transitions (irama), dynamics, and dramatic endings (suwuk), acting as the primary musical director of the ensemble.',
  },
  {
    id: 'q3',
    category: 'Ear Training',
    prompt: 'Listen carefully to this audio example. Which gamelan instrument produces this deep, blooming wave-like resonance?',
    audioCue: {
      label: 'Play Mystery Instrument',
      type: 'instrument',
      voice: 'gong',
      tuning: 'slendro',
      freqHz: 58.5,
    },
    options: [
      'Gambang Kayu (wooden xylophone)',
      'Kendang Tak (drum slap)',
      'Gong Ageng (great hanging gong)',
      'Saron Peking (high metallophone)',
    ],
    correctIndex: 2,
    explanation:
      'The Gong Ageng blooms gradually after being struck and exhibits the unmistakable slow acoustic pulsing known as "ombak" (waves).',
  },
  {
    id: 'q4',
    category: 'History',
    prompt: 'Where are the earliest stone carvings depicting proto-gamelan instruments in Indonesia located?',
    options: [
      '8th–9th century reliefs at Borobudur and Prambanan temples',
      '19th century Kraton Yogyakarta archives',
      '16th century Portuguese fortresses in Maluku',
      '1977 NASA Voyager Golden Record schematics',
    ],
    correctIndex: 0,
    explanation:
      'Carved panels on Central Java’s Borobudur and Prambanan temples (8th–9th century CE) show early metallophones, hanging gongs, drums, and flutes.',
  },
  {
    id: 'q5',
    category: 'Scales & Rhythm',
    prompt: 'What is the name of the four-beat melodic cell punctuated at the end by the Kenong?',
    options: [
      'Ombak',
      'Gatra',
      'Tabuh',
      'Gangsa',
    ],
    correctIndex: 1,
    explanation:
      'A Gatra is the fundamental four-beat metrical unit in Javanese gamelan notation, marked by Kenong and subdivided by Kethuk and Kempul.',
  },
  {
    id: 'q6',
    category: 'Ear Training',
    prompt: 'Listen to this short phrase. Which instrument family with crisp, dry wooden bars is playing?',
    audioCue: {
      label: 'Play Mystery Timbre',
      type: 'instrument',
      voice: 'gambang',
      tuning: 'slendro',
      freqHz: 398,
    },
    options: [
      'Gambang Kayu (ironwood/teak xylophone)',
      'Bonang Barung (bronze kettles)',
      'Gong Ageng',
      'Kenong',
    ],
    correctIndex: 0,
    explanation:
      'Gambang Kayu is the only wooden bar percussion instrument in the gamelan, yielding a warm, dry percussive decay unlike ringing bronze.',
  },
  {
    id: 'q7',
    category: 'History',
    prompt: 'Which Javanese gamelan composition was carried into interstellar space on the 1977 Voyager Golden Record?',
    options: [
      'Lancaran Ricik-Ricik',
      'Ketawang Puspawarna',
      'Bubaran Udan Mas',
      'Tabuh Gilak Kebyar',
    ],
    correctIndex: 1,
    explanation:
      '"Ketawang Puspawarna" ("Kinds of Flowers"), composed by Prince Mangkunegara IV, was chosen in 1977 to represent gamelan music on NASA’s Voyager Golden Record.',
  },
  {
    id: 'q8',
    category: 'Instruments',
    prompt: 'What alloy ratio of copper and tin creates authentic gamelan "gangsa" bronze?',
    options: [
      '50% iron and 50% brass',
      'Roughly 10 parts copper to 3 parts tin',
      'Pure cast aluminum with gold paint',
      '90% silver and 10% zinc',
    ],
    correctIndex: 1,
    explanation:
      'Traditional gangsa bronze—roughly 10 parts copper to 3 parts tin (~77%/23%)—delivers both brilliant shimmering overtones and structural durability under heavy hammering.',
  },
];
