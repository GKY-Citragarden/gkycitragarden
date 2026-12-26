// Site settings and the menu. Plain JS so astro.config.mjs can import it too.
export const SITE = {
  name: 'GKY Citra Garden',
  baseUrl: process.env.GKY_SITE_URL ?? 'https://www.gkycitra.com',
  apiBase: process.env.GKY_API_BASE ?? 'https://app.gkycitra.com',
  address: 'Citra Garden II Blok O9 No. 1, Jakarta Barat 11830',
  phone: '(021) 5453529, 54398490',
  email: 'tu@gkycitra.com',
  whatsapp: 'https://api.whatsapp.com/send?phone=628175453529',
  whatsappLabel: '0817 5453 529',
  instagram: 'https://www.instagram.com/gky_citra',
  youtube: { url: 'https://www.youtube.com/@GKYCitraGarden' },
  maps: 'https://www.google.com/maps?q=-6.144200,106.714388',
  mapsEmbed: 'https://www.google.com/maps?q=-6.144200,106.714388&z=17&output=embed',
};

// Service times from the previous gkycitra.com (December 2026), to be confirmed by the church.
export const KEBAKTIAN = [
  { nama: 'Kebaktian 1', jam: '06.30', keterangan: 'Bahasa Indonesia.' },
  { nama: 'Kebaktian 2', jam: '08.00', keterangan: 'Bahasa Indonesia. Lagu himne dengan piano, keyboard atau ensemble.' },
  { nama: 'Kebaktian 3', jam: '10.30', keterangan: 'Bahasa Indonesia, diterjemahkan ke Mandarin. Lagu himne.' },
  { nama: 'Kebaktian 4', jam: '17.00', keterangan: 'Bahasa Indonesia. Pujian kontemporer dengan tim musik.' },
  { nama: 'Kebaktian 5', jam: '08.30', keterangan: 'City Park: Hotel Aston Cengkareng, Ruang Tourmaline. Pujian kontemporer.' },
];
export const DOA = [
  { nama: 'Kebaktian Doa Malam', keterangan: 'Rabu, 19.30 sampai 21.00, ruang kebaktian utama lantai 2. Doa pribadi mulai 19.00.' },
  { nama: 'Persekutuan Doa Pagi', keterangan: 'Selasa sampai Jumat, 07.00 sampai 08.00, Ruang Serbaguna 1 lantai 1.' },
  { nama: 'Doa Pagi Sabtu', keterangan: 'Sabtu, 07.00 sampai 08.00, Ruang Remaja lantai 3.' },
];
export const SUNDAY_TIMES = '06.30, 08.00, 10.30 dan 17.00';
export const SUNDAY_SCHOOL_TIMES = '08.00 dan 10.30';
export const SUNDAY_SCHOOL_ROOM = 'Ruang Serba Guna 1 lantai 1';
export const SUNDAY_YOUTH_TIMES = '08.00 dan 10.30';
export const SERVICE_TIMES = [`Kebaktian Umum: Minggu ${SUNDAY_TIMES}`, 'City Park: Minggu 08.30', `Sekolah Minggu: Minggu ${SUNDAY_SCHOOL_TIMES}`, 'Doa Malam: Rabu 19.30'];

// Text taken from the previous gkycitra.com (December 2026). To be checked by the church.
// One page each, at /komunitas/<id>/ (src/pages/komunitas/[komisi].astro); the menu is built from this list.
export const KOMISI = [
  { id: 'anak', nama: 'Komisi Anak', lead: 'Anak-anak bertumbuh mengenal Tuhan.', isi: ['[DESKRIPSI KOMISI ANAK]'] },
  { id: 'remaja', nama: 'Komisi Remaja', lead: 'Untuk remaja usia SMP sampai SMA.', jadwal: `Kebaktian remaja: Minggu ${SUNDAY_YOUTH_TIMES}`, isi: ['Untuk remaja usia SMP sampai SMA (12 sampai 17 tahun). Remaja belajar, dilatih dan bertumbuh lewat pelayanan di Kebaktian Remaja, retret, camping, seminar, olahraga dan berbagai kegiatan bersama.'] },
  { id: 'pemuda', nama: 'Komisi Pemuda', lead: 'Untuk mahasiswa dan pemuda yang belum menikah.', jadwal: 'Setiap Sabtu, 17.00 sampai 19.00', isi: ['Komunitas untuk mahasiswa dan pemuda yang sudah bekerja dan belum menikah. Selain persekutuan rutin, ada retret, kelas pranikah, seminar, pelayanan sosial dan misi, serta olahraga.'] },
  { id: 'pasutri', nama: 'Komisi Pasutri', lead: 'Bertumbuh bersama sebagai pasangan suami istri.', isi: ['[DESKRIPSI KOMISI PASUTRI]'] },
  { id: 'wanita', nama: 'Komisi Wanita', lead: 'Persekutuan para ibu dan wanita.', jadwal: 'Setiap Jumat, 10.30 sampai 12.00, Ruang Serbaguna lantai 1', isi: ['Memperlengkapi para ibu dan wanita agar menjadi teladan di keluarga, gereja dan lingkungannya, lewat persekutuan dengan tema yang praktis dan berguna. Ada juga Paduan Suara Sharon.'] },
  { id: 'kaleb', nama: 'Komisi Kaleb', lead: 'Pembinaan jemaat lanjut usia.', jadwal: 'Setiap Kamis, 10.30, Ruang Serbaguna lantai 1 (bahasa Mandarin)', isi: ['Membina iman jemaat lanjut usia (55 tahun ke atas) agar hidup penuh sukacita dan tetap melayani. Ada senam khusus dan Paduan Suara Kaleb.'] },
];

export const NAV = [
  { label: 'Tentang Kami', path: '/tentang/', children: [
    { label: 'Visi & Misi', path: '/tentang/visi-misi/' },
    { label: 'Pengakuan Iman', path: '/tentang/pengakuan-iman/' },
    { label: 'Sejarah', path: '/tentang/sejarah/' },
    { label: 'Rohaniwan', path: '/tentang/rohaniwan/' },
    { label: 'Majelis', path: '/tentang/majelis/' },
    { label: 'Sekretariat', path: '/tentang/sekretariat/' },
    { label: 'Tanya Jawab (FAQ)', path: '/tentang/faq/' },
  ] },
  { label: 'Ibadah', path: '/ibadah/' },
  { label: 'Komunitas', path: '/komunitas/', children: KOMISI.map((k) => ({ label: k.nama, path: `/komunitas/${k.id}/` })) },
  { label: 'Pembinaan', path: '/pembinaan/', children: [
    { label: 'Perwilayahan dan KeHati', path: '/pembinaan/perwilayahan/' },
    { label: 'Pembinaan Warga Gereja', path: '/pembinaan/warga-gereja/' },
    { label: 'Perpustakaan dan Kolportase', path: '/pembinaan/perpustakaan/' },
  ] },
  { label: 'Pelayanan', path: '/pelayanan/' },
];
