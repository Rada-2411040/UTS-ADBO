/**
 * SISTEM CUTI OOP MINIMALIS (JavaScript ES6)
 * Mencakup Kuota, Pengajuan, dan Otorisasi Peran.
 */

// Konfigurasi Kuota
const KUOTA = {
    STAF: { TAHUNAN: 12, SAKIT: 2, MELAHIRKAN: 90 },
    MANAGER: { TAHUNAN: 15, SAKIT: 2, MELAHIRKAN: 90 }, // Kuota khusus untuk Manager
    HR: { TAHUNAN: 15, SAKIT: 2, MELAHIRKAN: 90 }
};

// --- KELAS UTAMA: KARYAWAN ---
class Karyawan {
    constructor(id, nama, peran) {
        this.id = id;
        this.nama = nama;
        this.peran = peran; // 'Staf', 'Manager', 'HR'
        this.sisaKuota = { ...KUOTA[peran.toUpperCase()] };
        this.pengajuan = [];
    }

    // Aksi 1: Mengajukan Cuti
    ajukanCuti(jenis, hari) {
        const jenisUpper = jenis.toUpperCase();
        console.log(`\n--- Pengajuan ${this.nama} (${this.peran}) ---`);

        if (this.sisaKuota[jenisUpper] === undefined) {
            return `[GAGAL] Jenis cuti ${jenis} tidak dikenal.`;
        }

        if (hari > this.sisaKuota[jenisUpper]) {
            return `[DITOLAK_KUOTA] Kuota Anda (${this.sisaKuota[jenisUpper]} hari) tidak cukup untuk mengajukan cuti ${jenis} ini.`;
        }

        const newReq = { id: Date.now(), jenis: jenisUpper, hari: hari, status: 'PENDING' };
        this.pengajuan.push(newReq);
        return `[DIAJUKAN] Cuti ${jenis} (${hari} hari) berhasil diajukan, menunggu persetujuan.`;
    }

    // Aksi 2: Menyetujui Cuti (Hanya untuk Manager/HR)
    setujuiCuti(pemohon, reqId) {
        if (this.peran !== 'Manager' && this.peran !== 'HR') {
            return `[GAGAL_OTORITAS] ${this.nama} (${this.peran}) tidak memiliki hak menyetujui.`;
        }

        const reqIndex = pemohon.pengajuan.findIndex(r => r.id === reqId && r.status === 'PENDING');
        if (reqIndex === -1) {
            return `[GAGAL] Pengajuan ID ${reqId} tidak ditemukan atau sudah diproses.`;
        }

        const req = pemohon.pengajuan[reqIndex];
        
        // Kurangi Kuota Pemohon
        pemohon.sisaKuota[req.jenis] -= req.hari;
        req.status = 'DISETUJUI';

        return `[DISETUJUI] Cuti ${req.jenis} ${pemohon.nama} disetujui oleh ${this.nama}. Sisa Kuota ${req.jenis}: ${pemohon.sisaKuota[req.jenis]} hari.`;
    }
}


// --- SIMULASI ---
const budi = new Karyawan(1, 'Budi', 'Staf');
const rina = new Karyawan(2, 'Rina', 'Manager');
const doni = new Karyawan(3, 'Doni', 'HR');

console.log(`Kuota Awal Budi (Staf):`, budi.sisaKuota);

// 1. Staf Budi mengajukan cuti Tahunan (5 hari)
const hasilA = budi.ajukanCuti('Tahunan', 5);
console.log(hasilA);
const reqBudiId = budi.pengajuan.find(r => r.status === 'PENDING').id;

// 2. Manager Rina menyetujui pengajuan Budi
const hasilB = rina.setujuiCuti(budi, reqBudiId);
console.log(hasilB);

// Cek Sisa Kuota Budi
console.log(`\nSisa Kuota Budi (Tahunan) setelah disetujui: ${budi.sisaKuota.TAHUNAN} hari.`);


// 3. Staf Budi mengajukan cuti yang kuotanya tidak cukup
const hasilC = budi.ajukanCuti('Tahunan', 8); // Kuota Budi sisa 7 (12 - 5)
console.error(hasilC);


// 4. Staf Budi mencoba menyetujui pengajuannya sendiri (Ditolak Otoritas)
const hasilD = budi.setujuiCuti(budi, 12345); 
console.error(hasilD);