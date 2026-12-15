export interface MuscleSeed {
  slug: string;
  name_id: string;
  body_side: 'front' | 'back';
  description: string;
  recovery_hours: number;
}

export const MUSCLE_GROUPS_SEED: MuscleSeed[] = [
  {
    slug: 'dada',
    name_id: 'Dada (Pectoralis)',
    body_side: 'front',
    description: 'Berperan utama saat gerakan mendorong ke depan seperti push-up.',
    recovery_hours: 48,
  },
  {
    slug: 'bahu',
    name_id: 'Bahu (Deltoid)',
    body_side: 'front',
    description: 'Mengangkat dan menstabilkan lengan ke segala arah.',
    recovery_hours: 48,
  },
  {
    slug: 'bisep',
    name_id: 'Bisep (Lengan Depan)',
    body_side: 'front',
    description: 'Menekuk siku dan membantu gerakan menarik.',
    recovery_hours: 36,
  },
  {
    slug: 'trisep',
    name_id: 'Trisep (Lengan Belakang)',
    body_side: 'back',
    description: 'Meluruskan siku dan mendukung gerakan mendorong.',
    recovery_hours: 36,
  },
  {
    slug: 'perut',
    name_id: 'Perut (Core / Abs)',
    body_side: 'front',
    description: 'Menstabilkan tulang belakang dan menjaga postur tubuh saat bergerak.',
    recovery_hours: 24,
  },
  {
    slug: 'punggung_atas',
    name_id: 'Punggung Atas (Lats & Rhomboid)',
    body_side: 'back',
    description: 'Menjaga bahu tetap tegap dan berperan saat menarik.',
    recovery_hours: 48,
  },
  {
    slug: 'punggung_bawah',
    name_id: 'Punggung Bawah (Erector Spinae)',
    body_side: 'back',
    description: 'Menopang tulang belakang saat berdiri, membungkuk, atau squat.',
    recovery_hours: 48,
  },
  {
    slug: 'paha_depan',
    name_id: 'Paha Depan (Quadriceps)',
    body_side: 'front',
    description: 'Meluruskan lutut saat berdiri, berjalan, squat, dan lunge.',
    recovery_hours: 60,
  },
  {
    slug: 'paha_belakang',
    name_id: 'Paha Belakang (Hamstring)',
    body_side: 'back',
    description: 'Menekuk lutut dan membantu meluruskan pinggul.',
    recovery_hours: 60,
  },
  {
    slug: 'bokong',
    name_id: 'Bokong (Glutes)',
    body_side: 'back',
    description: 'Penggerak utama pinggul saat squat, lunge, glute bridge, dan naik tangga.',
    recovery_hours: 60,
  },
  {
    slug: 'betis',
    name_id: 'Betis (Calves)',
    body_side: 'back',
    description: 'Mengangkat tumit saat berjalan, berlari, dan melompat.',
    recovery_hours: 24,
  },
];

export interface FoodSeed {
  name: string;
  category: string;
  serving_size: string;
  protein_g: number;
  carbs_g: number;
  calories: number;
  benefits: string;
  pre_workout_tip: string;
  post_workout_tip: string;
  icon_name: string;
}

export const FOODS_SEED: FoodSeed[] = [
  {
    name: 'Telur Ayam Rebus',
    category: 'Protein Hewani',
    serving_size: '2 butir (±100g)',
    protein_g: 12.6,
    carbs_g: 1.1,
    calories: 155,
    benefits: 'Sumber protein lengkap dengan asam amino esensial untuk membantu perbaikan jaringan otot setelah latihan.',
    pre_workout_tip: 'Cocok dimakan 1-2 jam sebelum latihan bersama sepotong roti atau nasi.',
    post_workout_tip: 'Praktis dimakan dalam 1 jam setelah workout untuk membantu pemenuhan protein.',
    icon_name: 'egg',
  },
  {
    name: 'Tempe Kukus / Panggang',
    category: 'Protein Nabati',
    serving_size: '100g (±3 potong sedang)',
    protein_g: 19,
    carbs_g: 9,
    calories: 193,
    benefits: 'Kaya protein nabati, serat, dan probiotik alami dari fermentasi kedelai yang ramah pencernaan.',
    pre_workout_tip: 'Pilih tempe kukus atau panggang agar tidak terlalu berminyak sebelum bergerak.',
    post_workout_tip: 'Padukan dengan nasi dan sayur sebagai menu makan utama setelah latihan.',
    icon_name: 'soy',
  },
  {
    name: 'Tahu Putih Kukus',
    category: 'Protein Nabati',
    serving_size: '150g (2 potong besar)',
    protein_g: 12,
    carbs_g: 3,
    calories: 114,
    benefits: 'Protein ringan yang mudah dicerna tubuh serta mengandung kalsium untuk kesehatan tulang.',
    pre_workout_tip: 'Ringan di perut jika dikonsumsi dalam sup bening 1,5 jam sebelum latihan.',
    post_workout_tip: 'Kombinasikan dengan telur atau tempe untuk menambah total protein harian.',
    icon_name: 'tofu',
  },
  {
    name: 'Ikan Kembung / Tongkol',
    category: 'Protein Hewani',
    serving_size: '100g fillet matang',
    protein_g: 22,
    carbs_g: 0,
    calories: 165,
    benefits: 'Tinggi protein dan mengandung omega-3 alami yang mendukung kesehatan jantung dan pemulihan.',
    pre_workout_tip: 'Lebih nyaman dimakan jauh sebelum latihan (2-3 jam) karena dicerna lebih lambat.',
    post_workout_tip: 'Sangat baik untuk makan siang atau malam setelah sesi latihan kekuatan.',
    icon_name: 'fish',
  },
  {
    name: 'Dada Ayam Tanpa Kulit',
    category: 'Protein Hewani',
    serving_size: '100g matang',
    protein_g: 27,
    carbs_g: 0,
    calories: 150,
    benefits: 'Sumber protein padat dengan lemak rendah untuk membantu membangun dan menjaga massa otot.',
    pre_workout_tip: 'Konsumsi porsi kecil bersama karbohidrat kompleks 2 jam sebelum workout.',
    post_workout_tip: 'Pasangkan dengan nasi dan tumis sayur untuk pemulihan menyeluruh.',
    icon_name: 'chicken',
  },
  {
    name: 'Pisang',
    category: 'Karbohidrat & Kalium',
    serving_size: '1 buah sedang (±118g)',
    protein_g: 1.3,
    carbs_g: 27,
    calories: 105,
    benefits: 'Menyediakan energi cepat yang mudah dicerna serta kalium untuk mendukung fungsi kontraksi otot.',
    pre_workout_tip: 'Ideal dimakan 30-45 menit sebelum latihan sebagai sumber energi praktis.',
    post_workout_tip: 'Membantu mengisi ulang cadangan energi bila dipadukan dengan susu atau telur.',
    icon_name: 'banana',
  },
  {
    name: 'Nasi Putih / Nasi Merah',
    category: 'Karbohidrat Pokok',
    serving_size: '150g matang (1 centong penuh)',
    protein_g: 4,
    carbs_g: 42,
    calories: 195,
    benefits: 'Sumber glikogen utama sebagai bahan bakar tubuh saat berolahraga dan selama pemulihan.',
    pre_workout_tip: 'Nasi putih porsi sedang 1,5-2 jam sebelum latihan memberi energi stabil.',
    post_workout_tip: 'Membantu mengembalikan energi yang terpakai bersama lauk tinggi protein.',
    icon_name: 'rice',
  },
  {
    name: 'Susu Segar / Rendah Lemak',
    category: 'Minuman Pemulihan',
    serving_size: '250 ml (1 gelas)',
    protein_g: 8,
    carbs_g: 12,
    calories: 125,
    benefits: 'Mengandung kombinasi protein whey dan kasein, cairan, serta elektrolit untuk hidrasi dan otot.',
    pre_workout_tip: 'Minum secukupnya bila perut nyaman dengan laktosa minimal 1 jam sebelum latihan.',
    post_workout_tip: 'Minuman cepat setelah workout bersama 1 buah pisang.',
    icon_name: 'milk',
  },
  {
    name: 'Kacang Tanah / Edamame Rebus',
    category: 'Protein & Lemak Baik',
    serving_size: '50g (1 genggam)',
    protein_g: 11,
    carbs_g: 8,
    calories: 180,
    benefits: 'Camilan bergizi berisi protein nabati, serat, dan magnesium yang mendukung relaksasi otot.',
    pre_workout_tip: 'Hindari makan terlalu banyak tepat sebelum latihan karena lemak memperlambat cerna.',
    post_workout_tip: 'Camilan sore yang baik untuk melengkapi kebutuhan kalori dan protein harian.',
    icon_name: 'peanut',
  },
  {
    name: 'Ubi Jalar Kukus',
    category: 'Karbohidrat Kompleks',
    serving_size: '150g (1 buah sedang)',
    protein_g: 2.5,
    carbs_g: 30,
    calories: 130,
    benefits: 'Karbohidrat lepas lambat dengan vitamin A dan serat untuk energi tahan lama tanpa lonjakan drastis.',
    pre_workout_tip: 'Makan 1,5-2 jam sebelum workout untuk tenaga yang stabil.',
    post_workout_tip: 'Cocok sebagai variasi pendamping ayam atau ikan setelah berolahraga.',
    icon_name: 'sweet-potato',
  },
];

export interface BadgeSeed {
  slug: string;
  title: string;
  description: string;
  icon: string;
  criteria_type: string;
  criteria_value: number;
}

export const BADGES_SEED: BadgeSeed[] = [
  {
    slug: 'first_lesson',
    title: 'Langkah Pertama',
    description: 'Menyelesaikan level pelajaran pertamamu di MASHLE.',
    icon: 'award',
    criteria_type: 'levels_completed',
    criteria_value: 1,
  },
  {
    slug: 'perfect_lesson',
    title: 'Fokus Sempurna',
    description: 'Menjawab 100% soal dengan benar dalam satu level.',
    icon: 'star',
    criteria_type: 'perfect_lessons',
    criteria_value: 1,
  },
  {
    slug: 'unit_1_master',
    title: 'Kenal Dasar Workout',
    description: 'Menyelesaikan seluruh level di Unit 1.',
    icon: 'shield',
    criteria_type: 'unit_completed',
    criteria_value: 1,
  },
  {
    slug: 'streak_3',
    title: 'Api Mulai Menyala',
    description: 'Menjaga streak belajar atau latihan selama 3 hari berturut-turut.',
    icon: 'flame',
    criteria_type: 'streak_days',
    criteria_value: 3,
  },
  {
    slug: 'streak_7',
    title: 'Konsisten 7 Hari',
    description: 'Menjaga streak selama 7 hari penuh tanpa putus.',
    icon: 'zap',
    criteria_type: 'streak_days',
    criteria_value: 7,
  },
  {
    slug: 'first_warmup_guided',
    title: 'Pemanasan Bijak',
    description: 'Menyelesaikan sesi pemanasan atau pendinginan guided pertamamu.',
    icon: 'sun',
    criteria_type: 'guided_completed',
    criteria_value: 1,
  },
  {
    slug: 'first_workout_log',
    title: 'Catatan Latihan #1',
    description: 'Mencatat latihan fisik pertamamu di aplikasi.',
    icon: 'dumbbell',
    criteria_type: 'workouts_logged',
    criteria_value: 1,
  },
  {
    slug: 'xp_500',
    title: 'Pejuang 500 XP',
    description: 'Mengumpulkan total 500 XP dari belajar dan berlatih.',
    icon: 'trophy',
    criteria_type: 'total_xp',
    criteria_value: 500,
  },
];
