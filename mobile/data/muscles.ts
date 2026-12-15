export type BackendMuscleSlug =
  | 'dada'
  | 'bahu'
  | 'bisep'
  | 'trisep'
  | 'perut'
  | 'punggung_atas'
  | 'punggung_bawah'
  | 'paha_depan'
  | 'paha_belakang'
  | 'bokong'
  | 'betis';

export interface MuscleAnatomySpec {
  id: string;
  backendSlug: BackendMuscleSlug;
  side: 'front' | 'back';
  nameId: string;
  nameLatin: string;
  functionText: string;
  d: string;
  fiberLines: string;
  center: { x: number; y: number };
}

/**
 * Siluet anatomi proporsional (viewBox="0 0 240 400")
 */
export const BODY_SILHOUETTE = {
  combinedBody:
    'M120 14 C106 14 98 25 98 38 C98 52 107 62 120 62 C133 62 142 52 142 38 C142 25 134 14 120 14 Z ' +
    'M109 59 L131 59 L134 74 L106 74 Z ' +
    'M70 84 Q120 72 170 84 L162 162 L156 208 Q120 220 84 208 L78 162 Z ' +
    'M70 84 C55 88 49 102 47 122 L39 162 L33 196 C32 204 38 208 43 205 L53 166 L64 124 L74 102 Z ' +
    'M170 84 C185 88 191 102 193 122 L201 162 L207 196 C208 204 202 208 197 205 L187 166 L176 124 L166 102 Z ' +
    'M84 206 L117 208 L113 288 L106 364 L109 384 Q97 389 88 383 L88 362 L79 286 Z ' +
    'M156 206 L123 208 L127 288 L134 364 L131 384 Q143 389 152 383 L152 362 L161 286 Z',
  spineCenterLine: 'M120 76 L120 206',
  clavicleLine: 'M86 86 Q120 94 154 86',
};

export const ANATOMICAL_MUSCLES: MuscleAnatomySpec[] = [
  // =====================
  // TAMPILAN DEPAN (FRONT)
  // =====================
  {
    id: 'trapezius_front',
    backendSlug: 'punggung_atas',
    side: 'front',
    nameId: 'Trapezius Atas',
    nameLatin: 'Musculus trapezius',
    functionText: 'Menstabilkan leher dan mengangkat tulang belikat saat menahan beban.',
    d: 'M107 68 L84 82 L106 84 Z M133 68 L156 82 L134 84 Z',
    fiberLines: 'M103 73 L92 81 M137 73 L148 81',
    center: { x: 120, y: 77 },
  },
  {
    id: 'deltoid_front',
    backendSlug: 'bahu',
    side: 'front',
    nameId: 'Bahu (Deltoid Depan & Samping)',
    nameLatin: 'Musculus deltoideus',
    functionText: 'Mengangkat lengan ke depan dan samping serta menjaga kestabilan sendi bahu.',
    d: 'M72 84 C56 86 50 100 52 114 L67 110 L76 92 Z M168 84 C184 86 190 100 188 114 L173 110 L164 92 Z',
    fiberLines: 'M64 90 L57 108 M69 92 L64 108 M176 90 L183 108 M171 92 L176 108',
    center: { x: 63, y: 99 },
  },
  {
    id: 'pectoralis',
    backendSlug: 'dada',
    side: 'front',
    nameId: 'Dada',
    nameLatin: 'Pectoralis major',
    functionText: 'Penggerak utama saat mendorong ke depan seperti pada gerakan push-up.',
    d: 'M77 90 L118 93 L118 128 Q94 134 75 117 Z M163 90 L122 93 L122 128 Q146 134 165 117 Z',
    fiberLines: 'M82 103 L114 106 M80 113 L115 118 M158 103 L126 106 M160 113 L125 118',
    center: { x: 98, y: 110 },
  },
  {
    id: 'bisep',
    backendSlug: 'bisep',
    side: 'front',
    nameId: 'Bisep',
    nameLatin: 'Biceps brachii',
    functionText: 'Menekuk siku dan memutar telapak tangan menghadap ke atas saat menarik.',
    d: 'M52 116 L67 113 L63 149 L47 146 Z M188 116 L173 113 L177 149 L193 146 Z',
    fiberLines: 'M58 118 L55 144 M182 118 L185 144',
    center: { x: 57, y: 132 },
  },
  {
    id: 'brachioradialis_front',
    backendSlug: 'bisep',
    side: 'front',
    nameId: 'Lengan Bawah',
    nameLatin: 'Brachioradialis',
    functionText: 'Membantu kekuatan genggaman dan kestabilan pergelangan tangan saat menumpu.',
    d: 'M46 151 L61 153 L52 189 L38 186 Z M194 151 L179 153 L188 189 L202 186 Z',
    fiberLines: 'M53 155 L46 184 M187 155 L194 184',
    center: { x: 48, y: 170 },
  },
  {
    id: 'abs',
    backendSlug: 'perut',
    side: 'front',
    nameId: 'Perut Tengah',
    nameLatin: 'Rectus abdominis',
    functionText: 'Menjaga postur tulang belakang tetap netral dan kokoh saat plank, squat, maupun push-up.',
    d: 'M102 132 L138 132 L135 202 Q120 207 105 202 Z',
    fiberLines: 'M120 133 L120 202 M104 149 L136 149 M104 166 L136 166 M105 184 L135 184',
    center: { x: 120, y: 165 },
  },
  {
    id: 'obliques',
    backendSlug: 'perut',
    side: 'front',
    nameId: 'Perut Samping',
    nameLatin: 'Obliquus externus abdominis',
    functionText: 'Mengontrol rotasi batang tubuh dan mencegah pinggul miring sebelah.',
    d: 'M82 134 L100 134 L102 198 L86 192 Z M158 134 L140 134 L138 198 L154 192 Z',
    fiberLines: 'M85 148 L98 158 M86 168 L99 178 M155 148 L142 158 M154 168 L141 178',
    center: { x: 92, y: 165 },
  },
  {
    id: 'quadriceps',
    backendSlug: 'paha_depan',
    side: 'front',
    nameId: 'Paha Depan',
    nameLatin: 'Quadriceps femoris',
    functionText: 'Meluruskan sendi lutut ketika berdiri dari squat, lunge, atau naik tangga.',
    d: 'M83 214 L108 216 L106 286 L82 282 Z M157 214 L132 216 L134 286 L158 282 Z',
    fiberLines: 'M95 220 L93 280 M102 232 L101 282 M145 220 L147 280 M138 232 L139 282',
    center: { x: 95, y: 248 },
  },
  {
    id: 'adductor',
    backendSlug: 'paha_depan',
    side: 'front',
    nameId: 'Paha Dalam',
    nameLatin: 'Adductor magnus & longus',
    functionText: 'Menjaga kestabilan lutut agar tidak bergoyang ke luar atau masuk saat squat.',
    d: 'M110 216 L118 216 L114 274 L108 272 Z M130 216 L122 216 L126 274 L132 272 Z',
    fiberLines: 'M113 222 L111 268 M127 222 L129 268',
    center: { x: 113, y: 242 },
  },
  {
    id: 'tibialis',
    backendSlug: 'betis',
    side: 'front',
    nameId: 'Depan Tulang Kering',
    nameLatin: 'Tibialis anterior',
    functionText: 'Mengangkat ujung kaki dan meredam pendaratan saat melangkah atau melompat.',
    d: 'M84 298 L98 298 L97 354 L88 352 Z M156 298 L142 298 L143 354 L152 352 Z',
    fiberLines: 'M91 304 L92 348 M149 304 L148 348',
    center: { x: 91, y: 325 },
  },

  // ========================
  // TAMPILAN BELAKANG (BACK)
  // ========================
  {
    id: 'trapezius_back',
    backendSlug: 'punggung_atas',
    side: 'back',
    nameId: 'Trapezius & Punggung Tengah',
    nameLatin: 'Trapezius & Rhomboideus',
    functionText: 'Menarik tulang belikat ke belakang agar bahu tidak membungkuk ke depan.',
    d: 'M108 66 L132 66 L154 88 L120 132 L86 88 Z',
    fiberLines: 'M120 70 L120 128 M96 90 L118 98 M144 90 L122 98 M104 106 L118 114 M136 106 L122 114',
    center: { x: 120, y: 98 },
  },
  {
    id: 'deltoid_back',
    backendSlug: 'bahu',
    side: 'back',
    nameId: 'Bahu Belakang',
    nameLatin: 'Deltoideus posterior',
    functionText: 'Menarik lengan ke arah belakang dan menjaga keseimbangan postur bahu.',
    d: 'M70 84 C55 88 50 100 52 114 L68 109 L78 90 Z M170 84 C185 88 190 100 188 114 L172 109 L162 90 Z',
    fiberLines: 'M64 90 L58 108 M176 90 L182 108',
    center: { x: 63, y: 98 },
  },
  {
    id: 'latissimus_dorsi',
    backendSlug: 'punggung_atas',
    side: 'back',
    nameId: 'Sayap Punggung (Lats)',
    nameLatin: 'Latissimus dorsi',
    functionText: 'Otot punggung lebar yang membantu gerakan menarik dan menstabilkan torso.',
    d: 'M78 106 L116 132 L116 166 L86 154 Z M162 106 L124 132 L124 166 L154 154 Z',
    fiberLines: 'M84 118 L112 138 M87 134 L113 152 M156 118 L128 138 M153 134 L127 152',
    center: { x: 98, y: 136 },
  },
  {
    id: 'trisep',
    backendSlug: 'trisep',
    side: 'back',
    nameId: 'Trisep',
    nameLatin: 'Triceps brachii',
    functionText: 'Meluruskan sendi siku dan membantu kekuatan dorong pada push-up & chair dip.',
    d: 'M51 116 L68 112 L63 149 L47 146 Z M189 116 L172 112 L177 149 L193 146 Z',
    fiberLines: 'M57 118 L53 144 M62 122 L60 144 M183 118 L187 144 M178 122 L180 144',
    center: { x: 57, y: 132 },
  },
  {
    id: 'brachioradialis_back',
    backendSlug: 'trisep',
    side: 'back',
    nameId: 'Lengan Bawah Belakang',
    nameLatin: 'Extensor carpi & Brachioradialis',
    functionText: 'Menopang pergelangan tangan saat push-up, plank, dan aktivitas menggenggam.',
    d: 'M46 151 L61 153 L52 189 L38 186 Z M194 151 L179 153 L188 189 L202 186 Z',
    fiberLines: 'M53 156 L46 184 M187 156 L194 184',
    center: { x: 48, y: 170 },
  },
  {
    id: 'erector_spinae',
    backendSlug: 'punggung_bawah',
    side: 'back',
    nameId: 'Punggung Bawah',
    nameLatin: 'Erector spinae',
    functionText: 'Menopang ruas tulang belakang agar tetap tegak dan aman saat berdiri atau membungkuk.',
    d: 'M94 158 L118 164 L118 196 L96 196 Z M146 158 L122 164 L122 196 L144 196 Z',
    fiberLines: 'M106 164 L106 192 M134 164 L134 192',
    center: { x: 120, y: 178 },
  },
  {
    id: 'gluteus',
    backendSlug: 'bokong',
    side: 'back',
    nameId: 'Bokong',
    nameLatin: 'Gluteus maximus & medius',
    functionText: 'Penggerak pinggul terkuat saat glute bridge, squat, lunge, dan menjaga keseimbangan panggul.',
    d: 'M84 198 Q102 192 119 202 L118 236 Q96 244 80 230 Z M156 198 Q138 192 121 202 L122 236 Q144 244 160 230 Z',
    fiberLines: 'M88 212 Q104 218 114 226 M152 212 Q136 218 126 226',
    center: { x: 100, y: 218 },
  },
  {
    id: 'hamstring',
    backendSlug: 'paha_belakang',
    side: 'back',
    nameId: 'Paha Belakang',
    nameLatin: 'Hamstrings (Biceps femoris)',
    functionText: 'Menekuk lutut dan membantu meluruskan pinggul bersama otot bokong.',
    d: 'M83 242 L115 242 L111 292 L84 290 Z M157 242 L125 242 L129 292 L156 290 Z',
    fiberLines: 'M95 246 L94 286 M104 246 L103 286 M145 246 L146 286 M136 246 L137 286',
    center: { x: 98, y: 266 },
  },
  {
    id: 'gastrocnemius',
    backendSlug: 'betis',
    side: 'back',
    nameId: 'Betis',
    nameLatin: 'Gastrocnemius & Soleus',
    functionText: 'Mengangkat tumit saat berjalan, berlari, calf raise, dan jumping jack.',
    d: 'M82 300 Q98 294 111 302 L106 346 L89 346 Z M158 300 Q142 294 129 302 L134 346 L151 346 Z',
    fiberLines: 'M93 304 L94 338 M102 306 L101 334 M147 304 L146 338 M138 306 L139 334',
    center: { x: 97, y: 322 },
  },
];

export const BACKEND_TO_DISPLAY_ID: Record<BackendMuscleSlug, string> = {
  dada: 'pectoralis',
  bahu: 'deltoid_front',
  bisep: 'bisep',
  trisep: 'trisep',
  perut: 'abs',
  punggung_atas: 'latissimus_dorsi',
  punggung_bawah: 'erector_spinae',
  paha_depan: 'quadriceps',
  paha_belakang: 'hamstring',
  bokong: 'gluteus',
  betis: 'gastrocnemius',
};

export const MUSCLES_BY_SIDE: Record<'front' | 'back', MuscleAnatomySpec[]> = {
  front: ANATOMICAL_MUSCLES.filter((m) => m.side === 'front'),
  back: ANATOMICAL_MUSCLES.filter((m) => m.side === 'back'),
};

export const COMBINED_FIBER_LINES: Record<'front' | 'back', string> = {
  front: MUSCLES_BY_SIDE.front.map((m) => m.fiberLines).filter(Boolean).join(' '),
  back: MUSCLES_BY_SIDE.back.map((m) => m.fiberLines).filter(Boolean).join(' '),
};
