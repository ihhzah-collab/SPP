/**
 * Helper formatting utils for Indonesian School Payment App
 */

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

export function formatTanggalIndo(dateString?: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatWaktuIndo(dateString?: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date) + ' WIB';
  } catch {
    return dateString;
  }
}

export function terbilang(nominal: number): string {
  const bilangan = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];

  function konversi(n: number): string {
    let hasil = '';
    if (n < 12) {
      hasil = ' ' + bilangan[n];
    } else if (n < 20) {
      hasil = konversi(n - 10) + ' Belas';
    } else if (n < 100) {
      hasil = konversi(Math.floor(n / 10)) + ' Puluh' + konversi(n % 10);
    } else if (n < 200) {
      hasil = ' Seratus' + konversi(n - 100);
    } else if (n < 1000) {
      hasil = konversi(Math.floor(n / 100)) + ' Ratus' + konversi(n % 100);
    } else if (n < 2000) {
      hasil = ' Seribu' + konversi(n - 1000);
    } else if (n < 1000000) {
      hasil = konversi(Math.floor(n / 1000)) + ' Ribu' + konversi(n % 1000);
    } else if (n < 1000000000) {
      hasil = konversi(Math.floor(n / 1000000)) + ' Juta' + konversi(n % 1000000);
    } else if (n < 1000000000000) {
      hasil = konversi(Math.floor(n / 1000000000)) + ' Miliar' + konversi(n % 1000000000);
    }
    return hasil;
  }

  if (nominal === 0) return 'Nol Rupiah';
  const hasil = konversi(Math.floor(Math.abs(nominal))).trim();
  return (hasil.charAt(0).toUpperCase() + hasil.slice(1) + ' Rupiah').replace(/\s+/g, ' ');
}

export function compileMessageTemplate(
  template: string,
  params: {
    nama_ortu?: string;
    nama_siswa?: string;
    kelas?: string;
    nama_tagihan?: string;
    periode?: string;
    nominal?: string;
    jatuh_tempo?: string;
    no_va?: string;
    nama_sekolah?: string;
    link_pembayaran?: string;
    no_kuitansi?: string;
    metode_bayar?: string;
    waktu_bayar?: string;
  }
): string {
  let result = template;
  for (const [key, value] of Object.entries(params)) {
    const placeholder = new RegExp(`{${key}}`, 'g');
    result = result.replace(placeholder, value || '');
  }
  return result;
}

export function generateWhatsAppLink(phoneNumber: string, message: string): string {
  // Format Indonesian phone numbers: replace starting 0 or +62
  let cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
  if (cleanNumber.startsWith('0')) {
    cleanNumber = '62' + cleanNumber.substring(1);
  } else if (!cleanNumber.startsWith('62')) {
    cleanNumber = '62' + cleanNumber;
  }
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

export function generateRandomVA(bankCode: string, studentId: string): string {
  const bankPrefixes: Record<string, string> = {
    BCA: '88001',
    BRI: '12888',
    MANDIRI: '89100',
    BNI: '98800',
  };
  const prefix = bankPrefixes[bankCode] || '88000';
  const cleanId = studentId.replace(/[^0-9]/g, '').padEnd(8, '0').slice(-8);
  return `${prefix}${cleanId}`;
}
