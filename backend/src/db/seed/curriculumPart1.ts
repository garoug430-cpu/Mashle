import { matchQ, mc, orderQ, tap, tf, type UnitSeed } from './curriculumHelpers.js';

export const UNITS_PART_1: UnitSeed[] = [
  // ========================================================
  // UNIT 1: Kenalan dengan Workout (3 levels x 6 = 18 soal)
  // ========================================================
  {
    order_index: 1,
    title: 'Kenalan dengan Workout',
    description: 'Pahami dasar olahraga, cara tubuh beradaptasi, dan mitos pemula.',
    color: '#FF7A00',
    icon: 'flame',
    levels: [
      {
        order_index: 1,
        title: 'Apa itu Workout?',
        xp_reward: 20,
        icon: 'sparkles',
        questions: [
          mc(
            1,
            'Selamat Datang di Dunia Workout!',
            'Workout bukan harus langsung angkat beban berat atau lari maraton. Latihan yang baik dimulai dari gerakan sederhana sesuai kemampuan tubuhmu saat ini.',
            'Apa tujuan utama workout bagi pemula pada 2-4 minggu pertama?',
            [
              'Membangun kebiasaan dan mempelajari teknik gerak yang benar',
              'Memaksakan latihan sampai tidak bisa berjalan',
              'Mengejar perubahan fisik drastis dalam 7 hari',
              'Berlatih 2 jam setiap hari tanpa istirahat',
            ],
            0,
            'Di awal, fokus terpenting adalah konsistensi dan teknik aman agar sendi serta otot beradaptasi secara bertahap.'
          ),
          tf(
            2,
            null,
            null,
            'Pemula harus berlatih setiap hari tanpa libur agar otot cepat kuat.',
            false,
            'Otot tidak tumbuh saat latihan, melainkan saat istirahat. Pemula idealnya memberi jeda 1 hari antar sesi kekuatan.'
          ),
          mc(
            3,
            'Tiga Komponen Dasar Kebugaran',
            'Latihan seimbang umumnya memadukan latihan kekuatan (seperti squat & push-up), kardio ringan (seperti jalan cepat), dan fleksibilitas.',
            'Manakah contoh latihan kekuatan menggunakan berat badan sendiri (bodyweight)?',
            ['Tidur siang', 'Bodyweight Squat dan Push-Up', 'Minum kopi sebelum duduk', 'Menonton video olahraga'],
            1,
            'Squat dan push-up melatih otot melawan beban tubuh sendiri tanpa alat apa pun.'
          ),
          orderQ(
            4,
            null,
            null,
            'Urutkan struktur satu sesi latihan yang aman untuk pemula:',
            ['Pemanasan dinamis 5 menit', 'Latihan inti dengan teknik rapi', 'Pendinginan & peregangan ringan'],
            'Sesi yang baik selalu diawali pemanasan untuk menyiapkan sendi, dilanjutkan inti latihan, lalu ditutup pendinginan.'
          ),
          tap(
            5,
            'Mengenal Otot Penopang Tubuh',
            'Otot perut (core) bekerja hampir di setiap gerakan untuk menjaga tulang belakang tetap stabil.',
            'Ketuk bagian otot PERUT pada siluet tubuh depan!',
            'front',
            ['perut'],
            'Otot perut (core/abs) terletak di bagian tengah depan tubuh dan berperan menstabilkan postur.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan istilah dasar workout dengan artinya:',
            [
              ['Repetisi (Rep)', '1 kali gerakan penuh dari awal hingga akhir'],
              ['Set', 'Kumpulan beberapa repetisi tanpa jeda panjang'],
              ['Rest (Istirahat)', 'Jeda antar set untuk memulihkan napas'],
            ],
            'Contoh: 2 set × 10 repetisi berarti melakukan 10 kali gerakan, istirahat, lalu mengulangi 10 kali lagi.'
          ),
        ],
      },
      {
        order_index: 2,
        title: 'Otot, Napas & Istirahat',
        xp_reward: 25,
        icon: 'heart',
        questions: [
          mc(
            1,
            'Mengapa Otot Bisa Pegal (DOMS)?',
            'Rasa pegal ringan 1-2 hari setelah latihan baru disebut DOMS (Delayed Onset Muscle Soreness). Ini wajar terjadi, tetapi nyeri tajam di sendi bukanlah hal normal.',
            'Apa yang harus kamu lakukan jika merasakan nyeri tajam atau pusing saat latihan?',
            [
              'Teruskan latihan agar lebih tangguh',
              'Segera hentikan latihan, istirahat, dan evaluasi teknik atau konsultasikan bila berlanjut',
              'Tambahkan beban agar nyerinya hilang',
              'Tahan napas lebih lama',
            ],
            1,
            'Pegal otot ringan wajar terjadi, tetapi nyeri tajam, pusing, atau sesak adalah tanda berhenti demi keselamatan.'
          ),
          tf(
            2,
            null,
            null,
            'Menahan napas saat mendorong beban membantu pemula lebih kuat dan aman.',
            false,
            'Menahan napas terus-menerus dapat membuat tekanan darah melonjak dan memicu pusing. Bernapaslah teratur: hembuskan saat mendorong/mengangkat.'
          ),
          mc(
            3,
            'Kualitas Tidur & Pemulihan',
            'Saat tidur nyenyak, tubuh melepaskan hormon pemulihan dan memperbaiki serabut otot yang bekerja saat latihan.',
            'Berapa durasi tidur yang umumnya dianjurkan untuk mendukung pemulihan orang dewasa?',
            ['3-4 jam per malam', '7-9 jam per malam', '12-14 jam per malam', 'Tidur tidak memengaruhi pemulihan'],
            1,
            'Tidur cukup sekitar 7-9 jam membantu pemulihan otot, energi, dan fokus latihan berikutnya.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot DADA pada siluet tubuh depan!',
            'front',
            ['dada'],
            'Otot dada (pectoralis) berada di bagian atas depan tubuh dan bekerja kuat saat push-up.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan cara bernapas yang baik saat melakukan gerakan kekuatan:',
            ['Tarik napas saat fase menurunkan tubuh', 'Jaga otot perut tetap kencang', 'Hembuskan napas saat mendorong naik'],
            'Bernapas sinkron menjaga suplai oksigen dan kestabilan tekanan dalam tubuh.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan sinyal tubuh dengan tindakan tepat:',
            [
              ['Pegal ringan besoknya', 'Istirahat aktif / latihan ringan'],
              ['Nyeri tajam di lutut/punggung', 'Hentikan gerakan segera'],
              ['Napas sangat terengah', 'Istirahat 60-90 detik & minum air'],
            ],
            'Mendengarkan sinyal tubuh adalah keterampilan penting agar tetap konsisten tanpa cedera.'
          ),
        ],
      },
      {
        order_index: 3,
        title: 'Bongkar Mitos Pemula',
        xp_reward: 30,
        icon: 'shield',
        questions: [
          tf(
            1,
            'Jangan Terjebak Mitos!',
            'Banyak informasi keliru beredar di media sosial tentang olahraga. Mari kita uji pemahamanmu.',
            'Berkeringat sangat banyak selalu berarti lemak yang terbakar jauh lebih banyak.',
            false,
            'Keringat adalah cara tubuh mendinginkan suhu, bukan pengukur langsung lemak yang terbakar. Suhu ruangan panas juga membuat kita berkeringat banyak.'
          ),
          tf(
            2,
            null,
            null,
            'Olahraga di rumah dengan berat badan sendiri (bodyweight) tetap efektif bagi pemula.',
            true,
            'Benar! Otot tidak membedakan apakah tahanan berasal dari dumbbell atau berat badan sendiri; keduanya memberi stimulus latihan yang efektif.'
          ),
          mc(
            3,
            null,
            null,
            'Mengapa klaim "perut rata dalam 7 hari hanya dengan sit-up" kurang tepat?',
            [
              'Karena sit-up terlalu mudah',
              'Karena pengurangan lemak terjadi menyeluruh di tubuh (tidak bisa spot reduction), dan butuh waktu serta pola makan seimbang',
              'Karena otot perut tidak bisa dilatih',
              'Karena sit-up hanya boleh dilakukan atlet',
            ],
            1,
            'Latihan perut menguatkan otot core, namun penurunan lemak tubuh terjadi secara menyeluruh lewat keseimbangan aktivitas, tidur, dan nutrisi.'
          ),
          mc(
            4,
            null,
            null,
            'Untuk pemula, berapa lama durasi latihan yang sudah sangat cukup dalam satu sesi?',
            ['20-35 menit yang fokus dan rutin', 'Wajib 2 jam nonstop', 'Minimal 3 jam', 'Tidak perlu bergerak sama sekali'],
            0,
            'Sesi singkat 20-35 menit yang dilakukan rutin 2-4 kali seminggu jauh lebih efektif daripada sesi maraton yang membuat kapok.'
          ),
          tap(
            5,
            null,
            null,
            'Ketuk otot BOKONG (glutes) pada siluet tubuh belakang!',
            'back',
            ['bokong'],
            'Otot bokong adalah salah satu otot terbesar dan terkuat tubuh yang menopang pinggul dan punggung.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan mitos dengan fakta ilmiahnya:',
            [
              ['Harus pegal parah agar berhasil', 'Faktanya: kemajuan diukur dari konsistensi & teknik'],
              ['Wanita latihan beban pasti kekar instan', 'Faktanya: pertumbuhan otot besar butuh waktu tahunan'],
              ['Cukup latihan 1 area agar lemak hilang di situ', 'Faktanya: lemak berkurang menyeluruh'],
            ],
            'Memahami fakta membuat ekspektasi tetap realistis dan perjalanan workout lebih menyenangkan.'
          ),
        ],
      },
    ],
  },

  // ========================================================
  // UNIT 2: Pemanasan (3 levels x 6 = 18 soal)
  // ========================================================
  {
    order_index: 2,
    title: 'Pemanasan',
    description: 'Siapkan sendi, naikkan suhu otot, dan kurangi risiko cedera sebelum inti.',
    color: '#2B8DFB',
    icon: 'sun',
    levels: [
      {
        order_index: 1,
        title: 'Mengapa Pemanasan?',
        xp_reward: 20,
        icon: 'sun',
        questions: [
          mc(
            1,
            'Mesin Tubuh Butuh Pemanasan',
            'Sama seperti kendaraan sebelum melaju, otot dan sendi bekerja lebih aman saat suhu tubuh naik bertahap selama 5-8 menit.',
            'Manfaat utama melakukan pemanasan sebelum latihan inti adalah...',
            [
              'Membuat tubuh langsung kelelahan sebelum mulai',
              'Meningkatkan suhu otot, aliran darah, dan kesiapan sendi',
              'Menggantikan seluruh sesi latihan kekuatan',
              'Menghilangkan kebutuhan minum air',
            ],
            1,
            'Pemanasan melancarkan sirkulasi darah ke otot dan melumasi cairan sendi sehingga gerak lebih halus.'
          ),
          tf(
            2,
            null,
            null,
            'Pemanasan sebaiknya diisi peregangan statis diam selama 60 detik per otot sebelum tubuh hangat.',
            false,
            'Sebelum latihan, peregangan dinamis (bergerak aktif) lebih dianjurkan dibanding menahan peregangan statis terlalu lama pada otot yang masih dingin.'
          ),
          mc(
            3,
            null,
            null,
            'Berapa lama durasi pemanasan yang ideal untuk sesi workout pemula?',
            ['10 detik saja', '5 hingga 8 menit', '45 menit penuh', 'Tidak perlu jika sudah makan'],
            1,
            '5-8 menit gerakan ringan dinamis sudah cukup untuk menaikkan suhu inti tubuh tanpa menghabiskan tenaga.'
          ),
          orderQ(
            4,
            null,
            null,
            'Urutkan tahapan pemanasan yang logis dari awal:',
            ['Mulai dari jalan di tempat / march ringan', 'Putar sendi bahu, pinggul & pergelangan kaki', 'Lakukan versi ringan dari gerakan inti'],
            'Mulai dengan menaikkan detak jantung ringan, mobilisasi sendi, lalu gerakan mirip latihan inti.'
          ),
          tap(
            5,
            null,
            null,
            'Ketuk otot BAHU yang sering kaku saat lama mengetik dan perlu dipanaskan sebelum push-up!',
            'front',
            ['bahu'],
            'Sendi bahu sangat mobile namun rentan tegang, sehingga Arm Circles dan Shoulder Rolls sangat membantu.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan tujuan pemanasan dengan efeknya:',
            [
              ['Suhu otot meningkat', 'Otot lebih elastis & siap berkontraksi'],
              ['Cairan sinovial sendi aktif', 'Sendi bergerak lebih licin dan nyaman'],
              ['Detak jantung naik bertahap', 'Jantung & napas tidak kaget saat masuk inti'],
            ],
            'Pemanasan menyiapkan sistem otot, sendi, dan kardiovaskular secara bersamaan.'
          ),
        ],
      },
      {
        order_index: 2,
        title: 'Pemanasan Dinamis',
        xp_reward: 25,
        icon: 'activity',
        questions: [
          mc(
            1,
            'Dinamis vs Statis',
            'Gerakan dinamis berarti tubuh terus bergerak lembut melalui rentang gerak sendi, misalnya Arm Circles atau Marching High Knees.',
            'Manakah yang termasuk gerakan pemanasan dinamis?',
            [
              'Arm Circles (memutar lengan) dan High Knees March',
              'Duduk diam memegang ujung kaki selama 1 menit',
              'Berbaring memejamkan mata 5 menit',
              'Langsung sprint sekuat tenaga',
            ],
            0,
            'Arm Circles dan High Knees March menggerakkan sendi secara aktif sehingga suhu tubuh naik perlahan.'
          ),
          tf(
            2,
            null,
            null,
            'Cat-Cow Mobility membantu menggerakkan tulang belakang sebelum melakukan latihan inti.',
            true,
            'Benar! Cat-Cow melenturkan tulang belakang dan mengaktifkan otot punggung serta perut secara lembut.'
          ),
          mc(
            3,
            null,
            null,
            'Sebelum melatih Bodyweight Squat, pemanasan spesifik apa yang paling relevan?',
            [
              'Memutar pergelangan tangan saja',
              'Hip Circles, Ankle Prep, dan setengah squat tanpa beban',
              'Push-up maksimal sampai gagal',
              'Menahan plank selama 2 menit',
            ],
            1,
            'Squat melibatkan pinggul, lutut, dan pergelangan kaki, jadi memanaskan area tersebut membuat posisi squat lebih dalam dan stabil.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot BETIS pada siluet belakang yang perlu dipersiapkan sebelum gerakan melompat!',
            'back',
            ['betis'],
            'Betis dan pergelangan kaki menopang pendaratan saat jumping jack atau berjalan cepat.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan cara melakukan Arm Circles yang benar:',
            ['Rentangkan lengan setinggi bahu dengan rileks', 'Putar lingkaran kecil ke depan selama 15 detik', 'Putar balik ke arah belakang selama 15 detik'],
            'Menjaga bahu tetap turun (tidak terangkat ke telinga) membuat sendi bahu nyaman saat berputar.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan gerakan pemanasan dengan area yang disiapkan:',
            [
              ['Arm Circles', 'Sendi bahu & lengan atas'],
              ['Hip Circles', 'Sendi panggul & pinggang'],
              ['Ankle & Calf Prep', 'Pergelangan kaki & betis'],
            ],
            'Setiap gerakan pemanasan memiliki fokus sendi tertentu agar siap berlatih.'
          ),
        ],
      },
      {
        order_index: 3,
        title: 'Siap Sebelum Mulai',
        xp_reward: 30,
        icon: 'check-circle',
        questions: [
          mc(
            1,
            'Cek Kondisi Sebelum Berlatih',
            'Selain tubuh, cek juga lingkungan sekitar: ruang cukup luas, lantai tidak licin, dan air minum tersedia.',
            'Tanda bahwa pemanasanmu sudah cukup dan tubuh siap masuk ke latihan inti adalah...',
            [
              'Tubuh terasa hangat, keringat tipis muncul, dan napas sedikit lebih cepat tapi masih bisa bicara',
              'Kaki sudah kram dan napas tersengal-sengal',
              'Kepala mulai berkunang-kunang',
              'Tubuh masih terasa dingin dan kaku',
            ],
            0,
            'Pemanasan ideal membuat tubuh terasa hangat dan siap bergerak, bukan kelelahan.'
          ),
          tf(
            2,
            null,
            null,
            'Jika waktu latihan mepet (hanya 15 menit), lebih baik tetap menyisihkan 3 menit pemanasan singkat daripada melewatkannya sama sekali.',
            true,
            'Benar! Pemanasan singkat 3 menit jauh lebih aman daripada langsung membebani otot yang dingin.'
          ),
          mc(
            3,
            null,
            null,
            'Saat melakukan Standing Torso Twist untuk pemanasan, apa yang harus diperhatikan?',
            [
              'Putar badan sekeras mungkin sampai berbunyi',
              'Putar perlahan dan biarkan tumit belakang sedikit ikut berputar agar lutut tidak terpuntir',
              'Kunci kaki rapat-rapat tanpa bergerak',
              'Tahan napas selama memutar',
            ],
            1,
            'Membiarkan tumit belakang terangkat saat berputar melindungi sendi lutut dari puntiran berlebih.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot PUNGGUNG BAWAH pada siluet tubuh belakang!',
            'back',
            ['punggung_bawah'],
            'Punggung bawah bekerja menstabilkan tubuh saat berdiri dan membungkuk, sehingga perlu dipanaskan dengan gerakan lembut seperti Cat-Cow.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan persiapan sebelum memulai sesi workout di rumah:',
            ['Pastikan lantai tidak licin & pakai alas kaki nyaman', 'Siapkan air minum di dekat area latihan', 'Lakukan pemanasan dinamis 5 menit'],
            'Lingkungan latihan yang aman mencegah terpeleset dan membantu latihan berjalan lancar.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan kondisi dengan penyesuaian pemanasan:',
            [
              ['Baru bangun tidur (tubuh kaku)', 'Mulai lebih pelan 6-8 menit'],
              ['Cuaca dingin / ruang ber-AC', 'Tambahkan march ringan agar tubuh hangat'],
              ['Akan latihan Push-Up', 'Fokuskan pada Arm Circles & pergelangan tangan'],
            ],
            'Menyesuaikan pemanasan dengan kondisi hari itu membuat latihan terasa jauh lebih nyaman.'
          ),
        ],
      },
    ],
  },

  // ========================================================
  // UNIT 3: Gerakan Dasar (3 levels x 6 = 18 soal)
  // ========================================================
  {
    order_index: 3,
    title: 'Gerakan Dasar',
    description: 'Kuasai pola gerak utama: dorong, kaki, inti, dan kardio ringan.',
    color: '#22C55E',
    icon: 'dumbbell',
    levels: [
      {
        order_index: 1,
        title: 'Dorong & Tubuh Atas',
        xp_reward: 25,
        icon: 'arrow-up-circle',
        questions: [
          mc(
            1,
            'Teknik Dasar Push-Up Aman',
            'Banyak pemula mengira siku harus membuka lurus 90 derajat ke samping. Faktanya, sudut siku sekitar 45 derajat ke belakang jauh lebih ramah untuk sendi bahu.',
            'Bagaimana posisi siku yang paling aman saat melakukan Push-Up?',
            [
              'Membuka lebar 90 derajat membentuk huruf T',
              'Menekuk sekitar 45 derajat ke arah belakang membentuk panah',
              'Siku tetap lurus terkunci tanpa ditekuk',
              'Menempelkan siku ke telinga',
            ],
            1,
            'Sudut 45 derajat menjaga sendi bahu berada di ruang gerak yang sehat dan mengaktifkan dada serta trisep dengan baik.'
          ),
          tf(
            2,
            null,
            null,
            'Memulai dengan Wall Push-Up atau Incline Push-Up (tangan di meja/kursi kokoh) adalah cara tepat membangun kekuatan sebelum Push-Up di lantai.',
            true,
            'Benar! Mengubah kemiringan tubuh mengurangi beban yang harus didorong sambil melatih teknik tubuh lurus yang sama.'
          ),
          tap(
            3,
            null,
            null,
            'Selain dada, otot mana di bagian belakang lengan yang ikut mendorong pada Push-Up dan Chair Dip? Ketuk pada siluet belakang!',
            'back',
            ['trisep'],
            'Trisep berfungsi meluruskan siku sehingga menjadi otot utama kedua saat mendorong.'
          ),
          mc(
            4,
            null,
            null,
            'Kesalahan paling umum saat Push-Up yang membuat pinggang tidak nyaman adalah...',
            [
              'Mengencangkan otot perut dan bokong',
              'Pinggul melorot ke bawah karena core kurang aktif',
              'Menghembuskan napas saat mendorong naik',
              'Meletakkan tangan sedikit lebih lebar dari bahu',
            ],
            1,
            'Jika otot perut rileks, pinggul akan jatuh dan menekan punggung bawah. Jaga tubuh lurus seperti papan!'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan langkah melakukan Wall Push-Up untuk pemula:',
            ['Berdiri satu lengan menghadap dinding dengan tangan setinggi dada', 'Kencangkan perut agar badan membentuk garis lurus', 'Tekuk siku perlahan hingga dada mendekati dinding', 'Dorong dinding kembali ke posisi awal'],
            'Urutan teknik yang rapi melatih kontrol sebelum mencoba variasi lantai.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan variasi gerakan dorong dengan tingkat kemudahannya:',
            [
              ['Wall Push-Up', 'Paling ringan — cocok hari pertama'],
              ['Incline Push-Up (tangan di meja)', 'Menengah ringan'],
              ['Floor Push-Up penuh', 'Tantangan lanjutan setelah teknik mantap'],
            ],
            'Progresi bertahap membuat pemula terus berkembang tanpa rasa frustrasi.'
          ),
        ],
      },
      {
        order_index: 2,
        title: 'Kaki & Bokong Kuat',
        xp_reward: 25,
        icon: 'footprints',
        questions: [
          mc(
            1,
            'Pola Gerak Squat',
            'Squat meniru gerakan alami duduk dan berdiri dari kursi. Kuncinya adalah mendorong pinggul ke belakang sambil menjaga telapak kaki menapak penuh.',
            'Saat turun pada Bodyweight Squat, ke arah mana lutut sebaiknya diarahkan?',
            [
              'Masuk ke dalam saling bersentuhan',
              'Sejajar mengikuti arah jari kaki',
              'Menghadap ke belakang',
              'Tumit diangkat tinggi agar lutut maju jauh',
            ],
            1,
            'Menjaga lutut sejajar dengan arah jari kaki melindungi ligamen lutut dan mengaktifkan otot bokong dengan optimal.'
          ),
          tf(
            2,
            null,
            null,
            'Jika lutut sedikit melewati ujung jari kaki saat squat sementara tumit tetap menapak dan punggung netral, hal itu normal secara anatomi.',
            true,
            'Benar! Proporsi tulang kaki setiap orang berbeda; yang penting tumit tetap menapak penuh dan beban terbagi rata.'
          ),
          tap(
            3,
            null,
            null,
            'Ketuk otot PAHA DEPAN (quadriceps) pada siluet depan yang bekerja keras saat meluruskan lutut pada squat!',
            'front',
            ['paha_depan'],
            'Quadriceps berada di paha bagian depan dan menjadi penggerak utama saat berdiri dari posisi squat.'
          ),
          mc(
            4,
            null,
            null,
            'Mengapa Glute Bridge sangat ramah untuk pemula yang ingin melatih bokong dan paha belakang?',
            [
              'Karena dilakukan sambil berbaring sehingga tekanan pada punggung dan lutut minimal',
              'Karena hanya melatih otot lengan',
              'Karena harus menggunakan barbel berat',
              'Karena dilakukan sambil melompat tinggi',
            ],
            0,
            'Glute Bridge melatih penggerak pinggul dengan stabil tanpa membebani tulang belakang secara vertikal.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan teknik melakukan Glute Bridge yang benar:',
            ['Berbaring telentang dengan lutut ditekuk dan kaki menapak', 'Kencangkan perut dan tekan tumit ke lantai', 'Angkat pinggul hingga bahu-pinggul-lutut segaris', 'Turunkan pinggul perlahan ke matras'],
            'Menekan melalui tumit membantu aktivasi bokong lebih terasa dan mencegah kram.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan gerakan tubuh bawah dengan otot utamanya:',
            [
              ['Bodyweight Squat', 'Paha depan & bokong'],
              ['Glute Bridge', 'Bokong & paha belakang'],
              ['Standing Calf Raise', 'Betis'],
            ],
            'Mengombinasikan ketiganya memberikan latihan tubuh bagian bawah yang seimbang.'
          ),
        ],
      },
      {
        order_index: 3,
        title: 'Inti & Kardio Ringan',
        xp_reward: 30,
        icon: 'zap',
        questions: [
          mc(
            1,
            'Memahami Plank & Dead Bug',
            'Otot inti (core) bertugas menahan tulang belakang tetap stabil, bukan sekadar membungkukkan badan berkali-kali.',
            'Pada latihan Forearm Plank, posisi tubuh yang benar adalah...',
            [
              'Pinggul menukik menyentuh lantai',
              'Bokong terangkat setinggi mungkin seperti segitiga',
              'Kepala, bahu, pinggul, dan tumit membentuk garis lurus dengan napas teratur',
              'Menahan napas sekuat tenaga',
            ],
            2,
            'Plank melatih ketahanan otot inti menjaga garis lurus tubuh sambil tetap bernapas tenang.'
          ),
          tf(
            2,
            null,
            null,
            'Dead Bug adalah alternatif latihan perut yang ramah punggung bawah karena punggung menempel di lantai.',
            true,
            'Benar! Dead Bug melatih koordinasi dan kekuatan core dengan risiko tekanan punggung yang sangat rendah.'
          ),
          tap(
            3,
            null,
            null,
            'Saat melakukan Superman Back Extension, bagian otot mana di sisi belakang yang menjadi fokus penguatan?',
            'back',
            ['punggung_bawah', 'punggung_atas'],
            'Superman Hold menguatkan otot sepanjang punggung dan bokong untuk mendukung postur tubuh tegap.'
          ),
          mc(
            4,
            null,
            null,
            'Bagaimana cara mendarat yang aman saat melakukan Jumping Jack?',
            [
              'Mendarat dengan ujung kaki secara lembut dan lutut sedikit menekuk',
              'Mendarat keras dengan tumit dan lutut terkunci',
              'Melompat setinggi mungkin lalu menjatuhkan badan',
              'Menutup mata agar fokus',
            ],
            0,
            'Pendaratan lembut melalui bola kaki dan lutut sedikit lentur meredam benturan pada sendi.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan langkah masuk ke posisi Forearm Plank:',
            ['Letakkan siku tepat di bawah bahu di atas matras', 'Luruskan kaki ke belakang bertumpu pada ujung kaki', 'Kencangkan perut dan bokong agar punggung rata', 'Bernapas tenang selama 20-30 detik'],
            'Untuk pemula, menahan 20 detik dengan form sempurna jauh lebih baik daripada 1 menit dengan pinggul melorot.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan gerakan dengan manfaat utamanya:',
            [
              ['Forearm Plank', 'Ketahanan otot inti & stabilitas bahu'],
              ['Dead Bug', 'Koordinasi perut tanpa beban leher/punggung'],
              ['Jumping Jack', 'Kardio ringan & koordinasi seluruh tubuh'],
            ],
            'Ketiga gerakan ini melengkapi program latihan rumah tanpa peralatan.'
          ),
        ],
      },
    ],
  },
];
