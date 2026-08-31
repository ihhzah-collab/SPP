export interface PresetLogo {
  id: string;
  name: string;
  category: string;
  description: string;
  svgDataUrl: string;
}

// Crisp Vector SVG School Emblems encoded as Data URLs
export const PRESET_SCHOOL_LOGOS: PresetLogo[] = [
  {
    id: 'garuda-emas',
    name: 'Garuda Cendekia Emas',
    category: 'Nasional & Umum',
    description: 'Lambang garuda perisai emas dengan obor ilmu dan buku pendidikan',
    svgDataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%231E1B4B" />
          <stop offset="100%" stop-color="%230F172A" />
        </linearGradient>
        <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23FDE047" />
          <stop offset="50%" stop-color="%23EAB308" />
          <stop offset="100%" stop-color="%23CA8A04" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(%23g1)" stroke="url(%23gold)" stroke-width="3.5" />
      <circle cx="60" cy="60" r="48" fill="none" stroke="%23EAB308" stroke-width="1.2" stroke-dasharray="3,2" />
      <!-- Star at top -->
      <polygon points="60,20 63,27 71,28 65,33 67,41 60,37 53,41 55,33 49,28 57,27" fill="url(%23gold)" />
      <!-- Open Book -->
      <path d="M38 72 C48 68 56 70 60 74 C64 70 72 68 82 72 L82 86 C72 82 64 84 60 88 C56 84 48 82 38 86 Z" fill="%23FFFFFF" stroke="%23CA8A04" stroke-width="1.5" />
      <line x1="60" y1="74" x2="60" y2="88" stroke="%23CA8A04" stroke-width="1.5" />
      <!-- Torch Flame -->
      <path d="M60 42 C56 50 64 54 60 64 C56 54 64 50 60 42 Z" fill="%23EF4444" />
      <path d="M60 46 C58 51 62 53 60 59 C58 53 62 51 60 46 Z" fill="%23F59E0B" />
      <!-- Torch Handle -->
      <path d="M57 64 L63 64 L61 72 L59 72 Z" fill="url(%23gold)" />
      <!-- Wings motif -->
      <path d="M30 52 C36 46 48 50 52 58 C46 58 38 56 30 52 Z" fill="url(%23gold)" />
      <path d="M90 52 C84 46 72 50 68 58 C74 58 82 56 90 52 Z" fill="url(%23gold)" />
    </svg>`,
  },
  {
    id: 'tut-wuri',
    name: 'Tut Wuri Handayani Klasik',
    category: 'Kemendikbud',
    description: 'Motif sayap semboyan pendidikan nasional Tut Wuri Handayani',
    svgDataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%230284C7" />
          <stop offset="100%" stop-color="%230369A1" />
        </linearGradient>
      </defs>
      <!-- Pentagon Base -->
      <polygon points="60,10 108,45 90,102 30,102 12,45" fill="url(%23blueGrad)" stroke="%23F8FAFC" stroke-width="3" />
      <polygon points="60,16 102,47 86,96 34,96 18,47" fill="none" stroke="%23FACC15" stroke-width="2" />
      <!-- Golden Wings -->
      <path d="M60 38 C75 42 88 56 86 78 C76 72 68 74 60 82 C52 74 44 72 34 78 C32 56 45 42 60 38 Z" fill="%23FACC15" stroke="%23CA8A04" stroke-width="1.5" />
      <!-- Belencong / Candle Light -->
      <path d="M60 44 C56 50 64 54 60 62 C56 54 64 50 60 44 Z" fill="%23EF4444" />
      <!-- Book at base -->
      <path d="M42 80 C50 78 56 79 60 82 C64 79 70 78 78 80 L78 89 C70 87 64 88 60 91 C56 88 50 87 42 89 Z" fill="%23FFFFFF" stroke="%231E293B" stroke-width="1.2" />
    </svg>`,
  },
  {
    id: 'perisai-akademik',
    name: 'Perisai Kehormatan Akademik',
    category: 'Prestasi & Unggulan',
    description: 'Lambang tameng pelindung kehormatan ilmu dengan laurel kemuliaan',
    svgDataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="%234338CA" />
          <stop offset="50%" stop-color="%23312E81" />
          <stop offset="100%" stop-color="%231E1B4B" />
        </linearGradient>
        <linearGradient id="gold2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23FDE047" />
          <stop offset="100%" stop-color="%23CA8A04" />
        </linearGradient>
      </defs>
      <!-- Shield Shape -->
      <path d="M60 12 C88 12 100 24 100 52 C100 82 60 108 60 108 C60 108 20 82 20 52 C20 24 32 12 60 12 Z" fill="url(%23shieldGrad)" stroke="url(%23gold2)" stroke-width="3.5" />
      <!-- Inner Shield Border -->
      <path d="M60 20 C82 20 92 30 92 52 C92 76 60 98 60 98 C60 98 28 76 28 52 C28 30 38 20 60 20 Z" fill="none" stroke="%23A5B4FC" stroke-width="1.2" stroke-dasharray="4,2" />
      <!-- Laurel Wreath -->
      <path d="M38 60 C38 48 44 38 60 36 C76 38 82 48 82 60 C82 72 74 80 60 84 C46 80 38 72 38 60 Z" fill="none" stroke="url(%23gold2)" stroke-width="2" />
      <!-- Academic Cap & Star -->
      <polygon points="60,40 76,47 60,54 44,47" fill="%23FFFFFF" stroke="url(%23gold2)" stroke-width="1.5" />
      <polygon points="60,60 62,65 67,66 63,70 64,75 60,72 56,75 57,70 53,66 58,65" fill="url(%23gold2)" />
    </svg>`,
  },
  {
    id: 'sains-stem',
    name: 'Akademi Sains & Teknologi STEM',
    category: 'Modern & Vokasi',
    description: 'Emblem orbit atom sains modern, digitalisasi, dan buku masa depan',
    svgDataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="stemBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%230F172A" />
          <stop offset="100%" stop-color="%230284C7" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="100" height="100" rx="28" fill="url(%23stemBg)" stroke="%2338BDF8" stroke-width="3" />
      <!-- Atom Ellipses -->
      <ellipse cx="60" cy="60" rx="36" ry="14" transform="rotate(-30 60 60)" fill="none" stroke="%2338BDF8" stroke-width="2" />
      <ellipse cx="60" cy="60" rx="36" ry="14" transform="rotate(30 60 60)" fill="none" stroke="%23818CF8" stroke-width="2" />
      <ellipse cx="60" cy="60" rx="36" ry="14" transform="rotate(90 60 60)" fill="none" stroke="%2334D399" stroke-width="2" />
      <!-- Center Nucleus/Book -->
      <circle cx="60" cy="60" r="10" fill="%23F8FAFC" stroke="%230284C7" stroke-width="2" />
      <path d="M55 58 L60 61 L65 58 L65 63 L60 66 L55 63 Z" fill="%230284C7" />
    </svg>`,
  },
  {
    id: 'islamic-school',
    name: 'Bina Insan Islamic Terpadu',
    category: 'Islam Terpadu / Pesantren',
    description: 'Bulan sabit, bintang fajar, dan kitab suci berseri hijau zamrud',
    svgDataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="islamicBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23064E3B" />
          <stop offset="100%" stop-color="%23065F46" />
        </linearGradient>
        <linearGradient id="islamicGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23FDE047" />
          <stop offset="100%" stop-color="%23D97706" />
        </linearGradient>
      </defs>
      <!-- 8-Point Star Geometry Base (Rub el Hizb) -->
      <rect x="20" y="20" width="80" height="80" rx="10" fill="url(%23islamicBg)" stroke="url(%23islamicGold)" stroke-width="3" />
      <rect x="20" y="20" width="80" height="80" rx="10" transform="rotate(45 60 60)" fill="url(%23islamicBg)" stroke="url(%23islamicGold)" stroke-width="3" />
      <circle cx="60" cy="60" r="32" fill="%23064E3B" stroke="url(%23islamicGold)" stroke-width="1.5" />
      <!-- Crescent & Star -->
      <path d="M66 38 C56 40 50 48 50 60 C50 72 58 80 68 80 C60 76 56 70 56 60 C56 50 60 42 66 38 Z" fill="url(%23islamicGold)" />
      <polygon points="68,52 70,56 74,57 71,60 72,64 68,62 64,64 65,60 62,57 66,56" fill="url(%23islamicGold)" />
      <!-- Open Quran -->
      <path d="M46 72 C52 70 57 71 60 73 C63 71 68 70 74 72 L74 79 C68 77 63 78 60 80 C57 78 52 77 46 79 Z" fill="%23FFFFFF" stroke="url(%23islamicGold)" stroke-width="1" />
    </svg>`,
  },
  {
    id: 'vokasi-kreasi',
    name: 'SMK Vokasi & Kreasi Nusantara',
    category: 'SMK / Vokasi',
    description: 'Roda gerigi industri, pena inovasi, dan tameng merah putih',
    svgDataUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="vokasiBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23991B1B" />
          <stop offset="100%" stop-color="%231E293B" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(%23vokasiBg)" stroke="%23E2E8F0" stroke-width="3" />
      <!-- Industrial Gear teeth -->
      <path d="M56 16 H64 V26 H56 Z M56 94 H64 V104 H56 Z M16 56 H26 V64 H16 Z M94 56 H104 V64 H94 Z M28 28 L34 34 L28 40 L22 34 Z M92 92 L98 98 L92 104 L86 98 Z M28 92 L34 86 L40 92 L34 98 Z M92 28 L98 34 L92 40 L86 34 Z" fill="%23E2E8F0" />
      <circle cx="60" cy="60" r="36" fill="%230F172A" stroke="%23F59E0B" stroke-width="2" />
      <!-- Pen / Compass / Lightning -->
      <polygon points="60,32 66,54 60,78 54,54" fill="%23F8FAFC" />
      <polygon points="60,32 66,54 60,60" fill="%23F59E0B" />
      <circle cx="60" cy="60" r="6" fill="%23DC2626" />
      <!-- Banner ribbon -->
      <path d="M34 84 L60 80 L86 84 L80 92 L60 88 L40 92 Z" fill="%23DC2626" stroke="%23FFFFFF" stroke-width="1" />
    </svg>`,
  },
];
