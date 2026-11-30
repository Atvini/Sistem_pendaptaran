
/* ==========================================
   1. MENGAMBIL ELEMEN HTML
========================================== */

const form = document.getElementById("form-pendaftaran");
const tabelPasien = document.getElementById("tabel-pasien");
const pencarian = document.getElementById("pencarian");

const totalPasien = document.getElementById("total-pasien");
const pasienLaki = document.getElementById("pasien-laki");
const pasienPerempuan = document.getElementById("pasien-perempuan");

const tombolSimpan = form.querySelector(".btn-submit");


/* ==========================================
   2. MENYIMPAN DATA PASIEN
========================================== */

// Mengambil data dari LocalStorage
let dataPasien = JSON.parse(
    localStorage.getItem("dataPasien")
) || [];

let idSedangDiedit = null;


/* ==========================================
   3. MENYIMPAN DATA KE LOCAL STORAGE
========================================== */

function simpanKeStorage() {
    localStorage.setItem(
        "dataPasien",
        JSON.stringify(dataPasien)
    );
}


/* ==========================================
   4. MENAMPILKAN DATA PASIEN
========================================== */

function tampilkanPasien(data = dataPasien) {

    // Menghapus isi tabel sebelumnya
    tabelPasien.innerHTML = "";

    if (data.length === 0) {
        const baris = document.createElement("tr");
        const kolom = document.createElement("td");

        kolom.colSpan = 8;
        kolom.textContent = "Belum ada data pasien.";
        kolom.style.textAlign = "center";

        baris.appendChild(kolom);
        tabelPasien.appendChild(baris);

    } else {

        data.forEach((pasien, index) => {

            const baris = document.createElement("tr");

            const nilai = [
                index + 1,
                pasien.nama,
                pasien.nik,
                pasien.jenisKelamin,
                pasien.tanggalLahir,
                pasien.telepon,
                pasien.alamat
            ];

            // Membuat kolom tabel menggunakan DOM
            nilai.forEach((isi) => {
                const kolom = document.createElement("td");
                kolom.textContent = isi;
                baris.appendChild(kolom);
            });

            // Membuat kolom tombol aksi
            const kolomAksi = document.createElement("td");

            const tombolEdit = document.createElement("button");
            tombolEdit.textContent = "Edit";
            tombolEdit.type = "button";
            tombolEdit.className = "btn-edit";
            tombolEdit.dataset.id = pasien.id;

            const tombolHapus = document.createElement("button");
            tombolHapus.textContent = "Hapus";
            tombolHapus.type = "button";
            tombolHapus.className = "btn-delete";
            tombolHapus.dataset.id = pasien.id;

            kolomAksi.appendChild(tombolEdit);
            kolomAksi.appendChild(tombolHapus);

            baris.appendChild(kolomAksi);

            tabelPasien.appendChild(baris);
        });
    }

    // Memperbarui statistik
    perbaruiStatistik();
}


/* ==========================================
   5. MENAMBAH DAN MENGEDIT PASIEN
========================================== */

form.addEventListener("submit", function(event) {

    event.preventDefault();

    // Mengambil nilai dari formulir
    const nama = document.getElementById("nama").value.trim();
    const nik = document.getElementById("nik").value.trim();
    const tanggalLahir = document.getElementById("tanggal-lahir").value;
    const jenisKelamin = document.getElementById("jenis-kelamin").value;
    const telepon = document.getElementById("telepon").value.trim();
    const alamat = document.getElementById("alamat").value.trim();

    // Validasi NIK
    if (!/^\d{16}$/.test(nik)) {
        alert("NIK harus terdiri dari 16 digit angka!");
        return;
    }

    // Validasi nomor telepon
    if (!/^\d{10,15}$/.test(telepon)) {
        alert("Nomor telepon harus terdiri dari 10-15 digit angka!");
        return;
    }

    // Memastikan NIK tidak digunakan pasien lain
    const nikSudahAda = dataPasien.some(pasien =>
        pasien.nik === nik && pasien.id !== idSedangDiedit
    );

    if (nikSudahAda) {
        alert("NIK sudah terdaftar!");
        return;
    }

    // Membuat objek data pasien
    const pasienBaru = {
        id: idSedangDiedit || Date.now().toString(),
        nama,
        nik,
        tanggalLahir,
        jenisKelamin,
        telepon,
        alamat
    };

    if (idSedangDiedit !== null) {

        // Memperbarui data pasien
        dataPasien = dataPasien.map(pasien =>
            pasien.id === idSedangDiedit ? pasienBaru : pasien
        );

        alert("Data pasien berhasil diperbarui!");

    } else {

        // Menambahkan pasien baru
        dataPasien.push(pasienBaru);

        alert("Pasien berhasil didaftarkan!");
    }

    // Menyimpan dan memperbarui tampilan
    simpanKeStorage();
    tampilkanPasien();

    // Mengosongkan formulir
    form.reset();
    idSedangDiedit = null;
    tombolSimpan.textContent = "+ Simpan Pasien";
});


/* ==========================================
   6. EDIT DAN HAPUS PASIEN
========================================== */

tabelPasien.addEventListener("click", function(event) {

    const id = event.target.dataset.id;

    if (!id) return;

    // Proses edit
    if (event.target.classList.contains("btn-edit")) {

        const pasien = dataPasien.find(p => p.id === id);

        if (!pasien) return;

        document.getElementById("nama").value = pasien.nama;
        document.getElementById("nik").value = pasien.nik;
        document.getElementById("tanggal-lahir").value = pasien.tanggalLahir;
        document.getElementById("jenis-kelamin").value = pasien.jenisKelamin;
        document.getElementById("telepon").value = pasien.telepon;
        document.getElementById("alamat").value = pasien.alamat;

        idSedangDiedit = id;

        tombolSimpan.textContent = "Perbarui Pasien";

        document.getElementById("form-pasien").scrollIntoView({
            behavior: "smooth"
        });
    }

    // Proses hapus
    if (event.target.classList.contains("btn-delete")) {

        const konfirmasi = confirm(
            "Apakah Anda yakin ingin menghapus pasien ini?"
        );

        if (konfirmasi) {

            dataPasien = dataPasien.filter(
                pasien => pasien.id !== id
            );

            simpanKeStorage();
            tampilkanPasien();

            alert("Data pasien berhasil dihapus!");

            if (idSedangDiedit === id) {
                form.reset();
                idSedangDiedit = null;
                tombolSimpan.textContent = "+ Simpan Pasien";
            }
        }
    }

});


/* ==========================================
   7. PENCARIAN PASIEN
========================================== */

pencarian.addEventListener("input", function() {

    const kataKunci = pencarian.value.toLowerCase();

    const hasilPencarian = dataPasien.filter(pasien =>
        pasien.nama.toLowerCase().includes(kataKunci) ||
        pasien.nik.includes(kataKunci)
    );

    tampilkanPasien(hasilPencarian);
});


/* ==========================================
   8. MEMPERBARUI STATISTIK
========================================== */

function perbaruiStatistik() {

    const jumlahLaki = dataPasien.filter(
        pasien => pasien.jenisKelamin === "Laki-laki"
    ).length;

    const jumlahPerempuan = dataPasien.filter(
        pasien => pasien.jenisKelamin === "Perempuan"
    ).length;

    totalPasien.textContent = dataPasien.length;
    pasienLaki.textContent = jumlahLaki;
    pasienPerempuan.textContent = jumlahPerempuan;
}


/* ==========================================
   9. RESET FORMULIR
========================================== */

form.addEventListener("reset", function() {

    idSedangDiedit = null;

    tombolSimpan.textContent = "+ Simpan Pasien";

});


/* ==========================================
   10. MENAMPILKAN DATA SAAT HALAMAN DIBUKA
========================================== */

tampilkanPasien();

console.log("Sistem Pendaftaran Pasien berhasil dijalankan!");
