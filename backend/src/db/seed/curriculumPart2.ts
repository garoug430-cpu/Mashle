import { matchQ, mc, orderQ, tap, tf, type UnitSeed } from './curriculumHelpers.js';

export const UNITS_PART_2: UnitSeed[] = [
  // ========================================================
  // UNIT 4: Pendinginan & Peregangan (3 levels x 6 = 18 soal)
  // ========================================================
  {
    order_index: 4,
    title: 'Pendinginan & Peregangan',
    description: 'Turunkan detak jantung bertahap dan jaga kelenturan otot setelah berlatih.',
    color: '#A855F7',
    icon: 'wind',
    levels: [
      {
        order_index: 1,
        title: 'Mengapa Pendinginan?',
        xp_reward: 20,
        icon: 'wind',
        questions: [
          mc(
            1,
            'Penutup Sesi yang Sering Dilupakan',
            'Setelah latihan selesai, tubuh tidak boleh langsung berhenti mendadak lalu berbaring. Pendinginan selama 5 menit membantu detak jantung turun perlahan.',
            'Apa tujuan utama melakukan pendinginan setelah workout?',
            [
              'Meningkatkan detak jantung ke level maksimal lagi',
              'Membantu detak jantung & pernapasan turun bertahap serta mengurangi rasa pusing',
              'Membuat otot menjadi kaku',
              'Menggantikan waktu tidur malam',
            ],
            1,
            'Pendinginan membantu aliran darah kembali stabil ke seluruh tubuh sehingga mencegah rasa pusing setelah latihan.'
          ),
          tf(
            2,
            null,
            null,
            'Peregangan statis (menahan posisi regang) paling tepat dilakukan saat pendinginan ketika otot masih hangat.',
            true,
            'Benar! Saat otot hangat seusai latihan, peregangan statis terasa lebih nyaman dan efektif menjaga kelenturan.'
          ),
          mc(
            3,
            null,
            null,
            'Berapa lama durasi tahan yang ideal untuk satu gerakan peregangan statis?',
            ['2 detik saja', '20-30 detik dengan napas tenang', '5 menit tanpa bergerak', 'Sampai terasa nyeri tajam'],
            1,
            'Menahan 20-30 detik pada titik terasa regang lembut (bukan nyeri) cukup untuk membantu otot rileks.'
          ),
          orderQ(
            4,
            null,
            null,
            'Urutkan transisi pendinginan setelah latihan kardio ringan:',
            ['Kurangi intensitas menjadi jalan santai 1-2 menit', 'Lakukan peregangan statis pada otot yang tadi dipakai', 'Tutup dengan pernapasan dalam yang lambat'],
            'Menurunkan tempo secara bertahap membantu tubuh berpindah mulus ke mode pemulihan.'
          ),
          tap(
            5,
            null,
            null,
            'Setelah sesi Squat dan Lunge, ketuk otot PAHA BELAKANG pada siluet belakang yang sering terasa tegang!',
            'back',
            ['paha_belakang'],
            'Hamstring di bagian belakang paha bekerja membantu pinggul dan lutut, serta sering kaku bagi yang banyak duduk.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan fase latihan dengan jenis peregangan utamanya:',
            [
              ['Sebelum latihan (tubuh dingin)', 'Peregangan dinamis (bergerak aktif)'],
              ['Sesudah latihan (tubuh hangat)', 'Peregangan statis (tahan 20-30 detik)'],
              ['Saat terasa nyeri tajam', 'Hentikan tarikan segera'],
            ],
            'Memilih jenis peregangan yang tepat di waktu tepat membuat tubuh lebih nyaman.'
          ),
        ],
      },
      {
        order_index: 2,
        title: 'Peregangan Statis Tepat',
        xp_reward: 25,
        icon: 'feather',
        questions: [
          mc(
            1,
            'Batas Aman Saat Meregang',
            'Peregangan seharusnya terasa seperti tarikan lembut yang melegakan, bukan rasa sakit yang membuatmu meringis.',
            'Bagaimana sensasi yang benar saat melakukan peregangan statis?',
            [
              'Nyeri tajam di sendi lutut atau bahu',
              'Tarikan ringan hingga sedang pada otot tanpa rasa nyeri menusuk',
              'Otot gemetar hebat dan kram',
              'Tidak bisa bernapas karena menahan sakit',
            ],
            1,
            'Jika muncul nyeri tajam atau kesemutan, kurangi kedalaman peregangan segera.'
          ),
          tf(
            2,
            null,
            null,
            'Memantul-mantul keras saat meregang (ballistic bouncing) aman dan dianjurkan untuk pemula.',
            false,
            'Memantul terlalu keras memicu refleks otot menegang dan berisiko cedera. Tahanlah secara tenang dan statis.'
          ),
          mc(
            3,
            null,
            null,
            'Setelah banyak melakukan Push-Up, peregangan apa yang membantu membuka area dada dan bahu depan?',
            ['Wall Calf Stretch', 'Chest Opener Stretch', 'Standing Quad Stretch', 'Ankle Circles'],
            1,
            'Chest Opener membuka otot pectoralis yang memendek setelah gerakan mendorong.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot LENGAN DEPAN (bisep) atau DADA yang ikut meregang saat melakukan Chest Opener Stretch!',
            'front',
            ['dada', 'bisep'],
            'Membuka kedua lengan ke belakang meregangkan dada, bahu depan, sekaligus bisep.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan langkah aman melakukan Standing Quad Stretch:',
            ['Berdiri di dekat dinding atau kursi untuk pegangan', 'Tekuk satu lutut ke belakang dan pegang punggung kaki', 'Rapatkan kedua lutut dan tahan 20-30 detik'],
            'Menjaga kedua lutut berdekatan dan punggung tetap tegak memastikan regangan tepat mengenai paha depan.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan gerakan pendinginan dengan otot targetnya:',
            [
              ['Standing Quad Stretch', 'Paha depan'],
              ['Seated Hamstring Stretch', 'Paha belakang'],
              ['Overhead Triceps Stretch', 'Lengan belakang (trisep)'],
            ],
            'Regangkan otot yang paling banyak bekerja pada sesi latihanmu hari itu.'
          ),
        ],
      },
      {
        order_index: 3,
        title: 'Napas & Relaksasi',
        xp_reward: 30,
        icon: 'moon',
        questions: [
          mc(
            1,
            'Mengaktifkan Mode Pemulihan',
            'Hembusan napas yang lebih panjang daripada tarikan napas memberi sinyal pada sistem saraf untuk menurunkan ketegangan dan detak jantung.',
            'Pola pernapasan mana yang paling membantu menenangkan tubuh saat pendinginan?',
            [
              'Bernapas cepat dan dangkal lewat mulut',
              'Tarik napas 4 detik lewat hidung, hembuskan pelan 6 detik',
              'Menahan napas selama 30 detik',
              'Menghela napas pendek berturut-turut',
            ],
            1,
            'Hembusan napas panjang merangsang sistem saraf parasimpatis (istirahat dan pemulihan).'
          ),
          tf(
            2,
            null,
            null,
            'Child’s Pose dapat membantu merilekskan punggung bawah dan bahu setelah latihan tubuh bagian atas maupun bawah.',
            true,
            'Benar! Child’s Pose adalah posisi istirahat lembut yang mengurangi ketegangan di punggung.'
          ),
          mc(
            3,
            null,
            null,
            'Saat melakukan Seated Hamstring Stretch, mengapa punggung sebaiknya tetap rata dan tidak membungkuk paksa?',
            [
              'Agar pinggul menekuk dengan benar dan mencegah tekanan berlebih pada punggung bawah',
              'Agar kaki terlihat lebih pendek',
              'Karena punggung tidak boleh ikut bergerak sama sekali seumur hidup',
              'Agar latihan menjadi lebih berat',
            ],
            0,
            'Mencondongkan tubuh dari pinggul (hip hinge) membuat regangan terfokus pada paha belakang tanpa menekan bantalan tulang belakang.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot PUNGGUNG ATAS pada siluet belakang yang terasa nyaman diregangkan saat Child’s Pose dan Cross-Body Stretch!',
            'back',
            ['punggung_atas'],
            'Punggung atas sering kaku akibat postur membungkuk; peregangan lembut membantu mengembalikan rasa nyaman.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan kebiasaan baik setelah pendinginan selesai:',
            ['Minum air putih secukupnya untuk mengganti cairan', 'Catat latihanmu untuk memantau kemajuan', 'Makan makanan bergizi seimbang dalam 1-2 jam'],
            'Hidrasi, pencatatan, dan nutrisi sederhana melengkapi siklus latihan yang sehat.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan gerakan pendinginan dengan manfaatnya:',
            [
              ['Child’s Pose', 'Melemaskan punggung bawah & bahu'],
              ['Wall Calf Stretch', 'Mengurangi kaku betis'],
              ['Napas 4-6 detik', 'Menurunkan detak jantung lebih cepat'],
            ],
            'Pendinginan yang konsisten membuat tubuh terasa segar, bukan lemas kelelahan.'
          ),
        ],
      },
    ],
  },

  // ========================================================
  // UNIT 5: Recovery & Nutrisi (3 levels x 6 = 18 soal)
  // ========================================================
  {
    order_index: 5,
    title: 'Recovery & Nutrisi',
    description: 'Pelajari pemulihan otot dan makanan simpel khas Indonesia tanpa diet ekstrem.',
    color: '#F59E0B',
    icon: 'utensils',
    levels: [
      {
        order_index: 1,
        title: 'Tidur & Pemulihan Otot',
        xp_reward: 25,
        icon: 'battery-charging',
        questions: [
          mc(
            1,
            'Otot Tumbuh Saat Istirahat',
            'Latihan memberi stimulus kecil pada serabut otot. Tubuh kemudian memperbaikinya agar sedikit lebih kuat saat kamu beristirahat dan makan cukup.',
            'Berapa lama umumnya otot besar seperti paha depan dan dada membutuhkan waktu pulih antar sesi latihan intens?',
            ['1 jam saja', 'Sekitar 48 hingga 60 jam', 'Harus menunggu 2 minggu', 'Tidak butuh waktu pulih'],
            1,
            'Otot besar rata-rata butuh 48-60 jam untuk pulih optimal, sedangkan otot kecil seperti perut/betis pulih lebih cepat (±24 jam).'
          ),
          tf(
            2,
            null,
            null,
            'Jika otot kaki masih sangat lelah dari latihan kemarin, melatih tubuh bagian atas hari ini tetap aman dilakukan.',
            true,
            'Benar! Itulah alasan pembagian jadwal latihan seperti Upper/Lower membantu otot lain pulih saat bagian lain berlatih.'
          ),
          mc(
            3,
            null,
            null,
            'Apa tanda bahwa kamu kurang waktu pemulihan (overreaching)?',
            [
              'Merasa bersemangat dan tidur nyenyak',
              'Kelelahan berkepanjangan, performa turun terus, dan sulit tidur',
              'Nafsu makan normal dan mood baik',
              'Otot terasa segar sebelum latihan',
            ],
            1,
            'Jika tubuh terus lelah dan performa menurun beberapa hari berturut-turut, ambil 1-2 hari istirahat penuh.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot PAHA DEPAN yang membutuhkan waktu pemulihan lebih lama (±60 jam) setelah sesi squat intens!',
            'front',
            ['paha_depan'],
            'Kelompok otot besar kaki bekerja sangat berat menopang tubuh sehingga butuh jeda pemulihan cukup.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan siklus adaptasi otot yang sehat:',
            ['Stimulus latihan kekuatan dengan teknik tepat', 'Asupan nutrisi & hidrasi yang cukup', 'Tidur cukup & jeda pemulihan 48 jam', 'Otot menjadi sedikit lebih kuat pada sesi berikutnya'],
            'Keempat langkah ini bekerja beriringan; melewatkan istirahat justru menghambat kemajuan.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan status recovery otot dengan keputusan latihan:',
            [
              ['Siap (100% pulih)', 'Aman dilatih sesuai jadwal'],
              ['Hampir pulih (50-99%)', 'Pilih latihan ringan atau peregangan'],
              ['Lelah (<50%)', 'Fokuskan latihan ke kelompok otot lain / istirahat'],
            ],
            'Mengatur jadwal berdasarkan status recovery mencegah cedera akibat kelelahan.'
          ),
        ],
      },
      {
        order_index: 2,
        title: 'Protein & Karbo Lokal',
        xp_reward: 25,
        icon: 'egg',
        questions: [
          mc(
            1,
            'Nutrisi Tidak Harus Mahal',
            'Kamu tidak wajib membeli suplemen mahal. Bahan lokal Indonesia seperti telur, tempe, tahu, ikan kembung, dada ayam, dan nasi sudah sangat mencukupi.',
            'Fungsi utama PROTEIN bagi tubuh yang rutin berolahraga adalah...',
            [
              'Membantu perbaikan dan pembentukan jaringan otot',
              'Menggantikan kebutuhan air putih',
              'Menghilangkan kebutuhan pemanasan',
              'Membuat keringat berhenti keluar',
            ],
            0,
            'Protein menyediakan asam amino sebagai bahan bangunan untuk memperbaiki jaringan otot setelah latihan.'
          ),
          tf(
            2,
            null,
            null,
            'Tempe dan tahu tidak mengandung protein sehingga hanya makanan hewani yang berguna untuk otot.',
            false,
            'Mitos! 100g tempe mengandung sekitar 19g protein nabati plus serat. Mengombinasikan protein nabati dan hewani sangat baik.'
          ),
          mc(
            3,
            null,
            null,
            'Untuk pemula yang ingin menjaga kebugaran dan massa otot, kisaran target protein harian yang wajar adalah...',
            [
              '0.2 gram per kg berat badan',
              '1.2 hingga 1.6 gram per kg berat badan',
              '5 gram per kg berat badan',
              'Tidak perlu protein sama sekali',
            ],
            1,
            'Rentang 1.2-1.6 g/kg BB cukup aman dan realistis dipenuhi dari makanan harian untuk mendukung pemulihan pemula.'
          ),
          tap(
            5 - 1,
            null,
            null,
            'Ketuk otot DADA atau BAHU pada siluet depan yang serabut ototnya diperbaiki oleh asam amino dari protein setelah Push-Up!',
            'front',
            ['dada', 'bahu'],
            'Setiap otot yang bekerja saat latihan membutuhkan kecukupan protein dan energi selama masa pemulihan.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan contoh piring makan seimbang lokal setelah workout:',
            ['Sumber karbohidrat: nasi atau ubi kukus', 'Sumber protein: ikan, ayam, telur, atau tempe', 'Serat & mikronutrien: sayur dan buah lokal'],
            'Konsep Isi Piringku memudahkan pemula memenuhi nutrisi tanpa perlu diet ekstrem.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan makanan Indonesia dengan peran utamanya:',
            [
              ['Telur, Tempe, Ikan, Ayam', 'Sumber protein perbaikan otot'],
              ['Nasi, Ubi, Pisang', 'Sumber karbohidrat pengisi energi'],
              ['Air putih & Susu', 'Hidrasi & elektrolit pemulihan'],
            ],
            'Perpaduan karbohidrat, protein, dan cairan dari bahan lokal sudah sangat lengkap untuk pemula.'
          ),
        ],
      },
      {
        order_index: 3,
        title: 'Sebelum & Sesudah Latihan',
        xp_reward: 30,
        icon: 'clock',
        questions: [
          mc(
            1,
            'Makan Nyaman Sebelum Gerak',
            'Makan terlalu kenyang sesaat sebelum latihan bisa membuat perut mual. Pilih camilan karbohidrat ringan jika latihan sudah dekat.',
            'Makanan apa yang praktis dimakan 30-45 menit sebelum latihan sebagai sumber energi cepat?',
            ['1 buah pisang', 'Seporsi besar gorengan berminyak', '3 piring nasi padang', 'Minuman bersoda tinggi gula saja'],
            0,
            'Pisang mudah dicerna, memberi energi karbohidrat cepat, serta mengandung kalium yang ramah untuk otot.'
          ),
          tf(
            2,
            null,
            null,
            'Pemula wajib minum suplemen bubuk protein tepat dalam 5 menit setelah latihan jika tidak ingin ototnya hilang.',
            false,
            'Mitos! Yang paling penting adalah total kecukupan protein dan gizi sepanjang hari. Makan menu bergizi dalam 1-2 jam setelah latihan sudah sangat baik.'
          ),
          mc(
            3,
            null,
            null,
            'Manakah kombinasi menu rumahan yang seimbang untuk pemulihan setelah sesi workout sore?',
            [
              'Nasi hangat, dada ayam atau tempe, dan tumis sayur',
              'Keripik kentang dan minuman manis kemasan saja',
              'Tidak makan sama sekali sampai besok siang',
              'Kopi hitam tanpa makanan apa pun',
            ],
            0,
            'Karbohidrat dari nasi membantu mengisi ulang glikogen, sedangkan ayam/tempe memberi protein untuk pemulihan otot.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot BETIS pada siluet belakang — mencukupi cairan dan kalium (misal dari pisang & air) membantu mencegah kram di area ini!',
            'back',
            ['betis'],
            'Dehidrasi ringan sering memicu kram pada betis dan telapak kaki saat atau setelah latihan.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan kebiasaan nutrisi harian yang mudah diterapkan pemula:',
            ['Minum air cukup sejak pagi hingga malam', 'Konsumsi camilan ringan (misal pisang) bila lapar sebelum latihan', 'Makan makanan utama berprotein (telur/tempe/ikan/ayam) setelahnya'],
            'Kebiasaan sederhana yang konsisten jauh lebih efektif daripada aturan diet yang terlalu rumit.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan waktu dengan pilihan makanan yang nyaman:',
            [
              ['30-45 menit sebelum workout', 'Pisang atau roti tawar tipis'],
              ['1-2 jam setelah workout', 'Nasi + telur/tempe/ikan + sayur'],
              ['Camilan sore praktis', 'Kacang tanah / edamame rebus atau susu'],
            ],
            'Mengatur waktu makan membuat perut nyaman saat bergerak dan bertenaga sepanjang hari.'
          ),
        ],
      },
    ],
  },

  // ========================================================
  // UNIT 6: Bikin Rutinitasmu (3 levels x 6 = 18 soal)
  // ========================================================
  {
    order_index: 6,
    title: 'Bikin Rutinitasmu',
    description: 'Susun jadwal latihan realistis, pahami set & repetisi, dan jaga konsistensi.',
    color: '#EC4899',
    icon: 'calendar',
    levels: [
      {
        order_index: 1,
        title: 'Frekuensi & Split Pemula',
        xp_reward: 25,
        icon: 'calendar',
        questions: [
          mc(
            1,
            'Jadwal Realistis Lebih Menang',
            'Rutinitas terbaik adalah jadwal yang benar-benar bisa kamu jalani tiap minggu di tengah kesibukan sekolah atau kerja.',
            'Pembagian latihan apa yang paling cocok untuk pemula yang berlatih 2-3 hari per minggu?',
            [
              'Full Body setiap sesi dengan jeda minimal 1 hari istirahat',
              'Melatih bisep saja 3 hari berturut-turut',
              'Latihan 7 hari tanpa jeda',
              'Hanya melatih tangan kanan di hari ganjil',
            ],
            0,
            'Full Body 2-3x/minggu melatih seluruh tubuh secara seimbang dan memberi 48 jam waktu pulih di antara sesi.'
          ),
          tf(
            2,
            null,
            null,
            'Jika punya waktu 4 hari per minggu, pembagian Upper (tubuh atas) dan Lower (tubuh bawah) membantu otot beristirahat bergantian.',
            true,
            'Benar! Hari Upper memberi waktu otot kaki beristirahat, dan hari Lower memberi waktu tubuh atas pulih.'
          ),
          mc(
            3,
            null,
            null,
            'Mengapa pemula sebaiknya menghindari jadwal 6-7 hari latihan kekuatan berturut-turut di bulan pertama?',
            [
              'Karena tubuh butuh adaptasi bertahap; jadwal terlalu padat mudah memicu kelelahan dan berhenti di tengah jalan',
              'Karena olahraga lebih dari 2 hari dilarang hukum',
              'Karena otot hanya boleh bergerak di akhir pekan',
              'Karena membuat sepatu cepat rusak',
            ],
            0,
            'Mulai dengan 2-3 hari per minggu membangun kebiasaan jangka panjang tanpa membebani sendi.'
          ),
          tap(
            4,
            null,
            null,
            'Pada hari "Upper Body", otot mana yang menjadi salah satu target utama? Ketuk bagian DADA pada siluet depan!',
            'front',
            ['dada'],
            'Sesi Upper Body melatih dada, bahu, punggung atas, bisep, dan trisep.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan contoh jadwal Full Body 3 hari per minggu yang sehat:',
            ['Senin: Full Body + jalan santai', 'Selasa: Istirahat / pemulihan', 'Rabu: Full Body + peregangan', 'Jumat: Full Body'],
            'Memberi jeda 1-2 hari di antara sesi Full Body membuat tenaga tetap optimal.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan waktu luang mingguan dengan jenis split terbaik:',
            [
              ['2 hari/minggu', 'Full Body (misal Senin & Kamis)'],
              ['3 hari/minggu', 'Full Body (Senin, Rabu, Jumat)'],
              ['4 hari/minggu', 'Upper / Lower Split (2x Upper, 2x Lower)'],
            ],
            'MASHLE menyediakan generator rutinitas otomatis di tab Pustaka sesuai jadwalmu!'
          ),
        ],
      },
      {
        order_index: 2,
        title: 'Set, Rep & Progresi',
        xp_reward: 30,
        icon: 'trending-up',
        questions: [
          mc(
            1,
            'Prinsip Progresi Bertahap',
            'Progressive overload berarti meningkatkan tantangan sedikit demi sedikit setelah gerakan terasa mudah dan tekniknya sudah rapi.',
            'Untuk pemula, jumlah set dan repetisi awal yang aman pada satu gerakan kekuatan adalah...',
            ['10 set × 50 repetisi', '2-3 set × 8-12 repetisi dengan teknik terkontrol', '1 set × 100 repetisi cepat', '0 set'],
            1,
            '2-3 set dengan 8-12 repetisi cukup memberi rangsangan latihan tanpa merusak teknik karena terlalu lelah.'
          ),
          tf(
            2,
            null,
            null,
            'Meningkatkan tantangan bisa dilakukan tanpa menambah beban berat, misalnya dengan menambah 1-2 repetisi atau memperlambat tempo turun.',
            true,
            'Benar! Menambah repetisi, memperhalus kontrol gerakan, atau beralih dari Wall Push-Up ke Incline Push-Up adalah progresi yang aman.'
          ),
          mc(
            3,
            null,
            null,
            'Apa arti rumus Total Volume Latihan yang sering dipakai untuk memantau progres?',
            [
              'Set × Repetisi × Beban',
              'Usia + Tinggi Badan',
              'Jumlah lagu yang didengar',
              'Berat badan dibagi jam tidur',
            ],
            0,
            'Total volume (Set × Reps × Beban) membantu melihat perkembangan kapasitas kerja otot dari minggu ke minggu.'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot BOKONG pada siluet belakang — gerakan seperti Glute Bridge dan Squat bisa ditingkatkan progresinya secara bertahap!',
            'back',
            ['bokong'],
            'Kamu bisa memantau status kesiapan tiap otot di Peta Otot sebelum menentukan gerakan hari ini.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan tahapan progresi Push-Up yang aman bagi pemula:',
            ['Kuasai Wall Push-Up 3×12 dengan form rapi', 'Naik ke Incline Push-Up (tangan di meja/bangku kokoh)', 'Lanjutkan ke Knee Push-Up atau Floor Push-Up penuh'],
            'Menaikkan level setelah form stabil meminimalkan risiko cedera bahu dan pergelangan tangan.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan cara progresi dengan contohnya:',
            [
              ['Tambah repetisi', 'Dari 8 rep menjadi 10 rep dengan form sama'],
              ['Tingkatkan variasi', 'Dari Wall Push-Up ke Incline Push-Up'],
              ['Tambah durasi tahan', 'Dari Plank 20 detik ke 30 detik'],
            ],
            'Perubahan kecil yang konsisten dalam beberapa bulan menghasilkan kemajuan besar.'
          ),
        ],
      },
      {
        order_index: 3,
        title: 'Konsistensi & Keselamatan',
        xp_reward: 35,
        icon: 'award',
        questions: [
          mc(
            1,
            'Kunci Terbesar: Konsistensi Ramah Tubuh',
            'Semua orang pernah melewatkan jadwal latihan karena sibuk atau lelah. Tidak masalah! Yang penting adalah kembali melanjutkan sesi berikutnya tanpa rasa bersalah.',
            'Jika kamu terpaksa melewatkan 2 hari latihan karena sibuk atau sakit ringan, langkah terbaik adalah...',
            [
              'Berhenti olahraga selamanya karena gagal sempurna',
              'Melanjutkan kembali dengan intensitas nyaman setelah kondisi pulih',
              'Menggandakan semua latihan sekaligus dalam 1 jam',
              'Tidak makan seharian sebagai hukuman',
            ],
            1,
            'Konsistensi jangka panjang dibangun dari fleksibilitas dan sikap positif, bukan kesempurnaan sesaat.'
          ),
          tf(
            2,
            null,
            null,
            'Konten di aplikasi kebugaran bersifat edukasi umum; jika memiliki kondisi medis atau nyeri menetap, sebaiknya berkonsultasi dengan tenaga kesehatan profesional.',
            true,
            'Benar! Keselamatan selalu nomor satu. Konsultasi profesional membantu menyesuaikan latihan jika ada cedera atau kondisi kesehatan khusus.'
          ),
          mc(
            3,
            null,
            null,
            'Manakah indikator kemajuan latihan yang paling sehat untuk dipantau?',
            [
              'Teknik gerakan lebih rapi, napas lebih teratur, dan aktivitas harian terasa lebih ringan',
              'Membandingkan diri terus-menerus dengan atlet profesional di media sosial',
              'Menimbang berat badan setiap 2 jam sekali',
              'Menghitung seberapa parah pegal yang dirasakan',
            ],
            0,
            'Tubuh yang lebih bertenaga, tidur lebih nyenyak, dan gerakan makin stabil adalah kemenangan nyata!'
          ),
          tap(
            4,
            null,
            null,
            'Ketuk otot PERUT sebagai simbol pengingat menjaga postur tegap dan core aktif di setiap gerakan!',
            'front',
            ['perut'],
            'Selamat! Kamu telah mempelajari peta otot utama tubuh dan dasar workout yang aman.'
          ),
          orderQ(
            5,
            null,
            null,
            'Urutkan kebiasaan juara MASHLE agar latihan bertahan lama:',
            ['Pilih jadwal realistis 2-4 hari/minggu', 'Selalu mulai dengan pemanasan & jaga teknik', 'Akhiri dengan pendinginan & cukupi tidur/nutrisi', 'Rayakan progres kecilmu tiap minggu'],
            'Langkah kecil yang diulang tiap minggu akan membentuk gaya hidup aktif yang menyenangkan.'
          ),
          matchQ(
            6,
            null,
            null,
            'Cocokkan fitur MASHLE dengan kegunaannya untukmu:',
            [
              ['Peta Otot', 'Cek status recovery otot sebelum berlatih'],
              ['Pemanasan Guided', 'Timer hitung mundur persiapan sendi'],
              ['Generator Rutinitas', 'Buat jadwal otomatis sesuai harimu'],
            ],
            'Sekarang kamu siap mempraktikkan ilmu dasar workout dengan aman dan percaya diri!'
          ),
        ],
      },
    ],
  },
];
