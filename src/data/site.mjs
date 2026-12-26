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
  { label: 'Komunitas', path: '/komunitas/', children: [
    { label: 'Komisi', path: '/komunitas/komisi/' },
    { label: 'Perwilayahan dan KeHati', path: '/komunitas/perwilayahan/' },
    { label: 'Pembinaan Warga Gereja', path: '/komunitas/pembinaan/' },
    { label: 'Perpustakaan dan Kolportase', path: '/komunitas/perpustakaan/' },
  ] },
  { label: 'Pelayanan', path: '/pelayanan/' },
];
