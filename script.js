// ========================================
// 1. NAVIGASI WEBSITE
// ========================================

const tombolNavigasi = document.querySelectorAll(".nav-btn");

tombolNavigasi.forEach(function(tombol) {

    tombol.addEventListener("click", function() {

        const halaman = tombol.dataset.page;

        pindahHalaman(halaman);

    });

});


function pindahHalaman(namaHalaman) {

    const semuaHalaman = document.querySelectorAll(".page");

    semuaHalaman.forEach(function(halaman) {
        halaman.classList.remove("active");
    });

    const halamanTujuan = document.getElementById(namaHalaman);

    if (halamanTujuan) {
        halamanTujuan.classList.add("active");
    }

    tombolNavigasi.forEach(function(tombol) {

        tombol.classList.remove("active");

        if (tombol.dataset.page === namaHalaman) {
            tombol.classList.add("active");
        }

    });

    if (namaHalaman === "visualisasi") {
        gambarGrafik();
    }

}


// ========================================
// 2. DATA AWAL BANGUN DATAR
// ========================================

const daftarBangun = {

    segitiga: [
        {x: 1, y: 1},
        {x: 5, y: 1},
        {x: 3, y: 4}
    ],

    persegi: [
        {x: 1, y: 1},
        {x: 4, y: 1},
        {x: 4, y: 4},
        {x: 1, y: 4}
    ],

    persegiPanjang: [
        {x: 1, y: 1},
        {x: 6, y: 1},
        {x: 6, y: 3},
        {x: 1, y: 3}
    ]

};


// ========================================
// 3. VARIABEL GLOBAL
// ========================================

let titikAwal = [];
let titikHasil = [];
let titikVisual = [];

let pusat = {
    x: 0,
    y: 0
};

let sudahDirotasi = false;

let animasiFrame = null;
let sudutTarget = 0;


// ========================================
// 4. MEMILIH BANGUN DATAR
// ========================================

const pilihanBangun = document.getElementById("preset");

const inputKoordinat = document.getElementById("koordinat");


function tampilkanKoordinat() {

    const jenis = pilihanBangun.value;

    if (jenis === "custom") {
        inputKoordinat.value = "";
        inputKoordinat.focus();
        return;
    }

    const data = daftarBangun[jenis];

    inputKoordinat.value = data.map(function(titik) {
        return titik.x + "," + titik.y;
    }).join("\n");

    titikAwal = data.map(function(titik) {
        return {x: titik.x, y: titik.y};
    });

    titikHasil = [];
    titikVisual = [];

    sudahDirotasi = false;

    gambarGrafik();

}


pilihanBangun.addEventListener(
    "change",
    tampilkanKoordinat
);


// ========================================
// 5. MEMBACA KOORDINAT
// ========================================

function bacaKoordinat() {

    const teks = inputKoordinat.value.trim();

    if (teks === "") {
        throw new Error("Masukkan koordinat bangun terlebih dahulu.");
    }

    const baris = teks.split("\n");

    const titik = baris.map(function(item, index) {

        const bagian = item.trim().split(",");

        if (bagian.length !== 2) {
            throw new Error(
                "Format koordinat pada baris " +
                (index + 1) +
                " harus berupa x,y."
            );
        }

        const x = Number(bagian[0].trim());
        const y = Number(bagian[1].trim());

        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            throw new Error(
                "Koordinat pada baris " +
                (index + 1) +
                " harus berupa angka."
            );
        }

        return {
            x: x,
            y: y
        };

    });

    if (titik.length < 3) {
        throw new Error(
            "Bangun datar harus memiliki minimal 3 titik."
        );
    }

    return titik;

}


// ========================================
// 6. RUMUS ROTASI
// ========================================

function hitungRotasi(titik, a, b, sudut) {

    const radian = sudut * Math.PI / 180;

    const cos = Math.cos(radian);
    const sin = Math.sin(radian);

    return titik.map(function(p) {

        const x = a +
            (p.x - a) * cos -
            (p.y - b) * sin;

        const y = b +
            (p.x - a) * sin +
            (p.y - b) * cos;

        return {
            x: Number(x.toFixed(3)),
            y: Number(y.toFixed(3))
        };

    });

}


// ========================================
// 7. MENGGAMBAR BIDANG KOORDINAT
// ========================================

const kanvas = document.getElementById("kanvas");

const ctx = kanvas.getContext("2d");


function gambarGrafik() {

    const lebar = kanvas.width;
    const tinggi = kanvas.height;

    ctx.clearRect(0, 0, lebar, tinggi);

    const semuaTitik = titikAwal.concat(
        titikVisual.length > 0 ? titikVisual : []
    );

    semuaTitik.push(pusat);

    if (semuaTitik.length === 0) {
        return;
    }

    let minX = Math.min(...semuaTitik.map(p => p.x));
    let maxX = Math.max(...semuaTitik.map(p => p.x));

    let minY = Math.min(...semuaTitik.map(p => p.y));
    let maxY = Math.max(...semuaTitik.map(p => p.y));

    minX = Math.min(minX, -5);
    maxX = Math.max(maxX, 5);

    minY = Math.min(minY, -5);
    maxY = Math.max(maxY, 5);

    const rentangX = maxX - minX;
    const rentangY = maxY - minY;

    const padding = 55;

    const skala = Math.min(
        (lebar - padding * 2) / rentangX,
        (tinggi - padding * 2) / rentangY
    );

    const pusatX = lebar / 2;
    const pusatY = tinggi / 2;

    const tengahX = (minX + maxX) / 2;
    const tengahY = (minY + maxY) / 2;

    function ubahKoordinat(x, y) {

        return {
            x: pusatX + (x - tengahX) * skala,
            y: pusatY - (y - tengahY) * skala
        };

    }


    // GRID

    ctx.strokeStyle = "#eeeeee";
    ctx.lineWidth = 1;

    for (
        let x = Math.ceil(minX);
        x <= Math.floor(maxX);
        x++
    ) {

        const posisi = ubahKoordinat(x, 0);

        ctx.beginPath();
        ctx.moveTo(posisi.x, 0);
        ctx.lineTo(posisi.x, tinggi);
        ctx.stroke();

    }


    for (
        let y = Math.ceil(minY);
        y <= Math.floor(maxY);
        y++
    ) {

        const posisi = ubahKoordinat(0, y);

        ctx.beginPath();
        ctx.moveTo(0, posisi.y);
        ctx.lineTo(lebar, posisi.y);
        ctx.stroke();

    }


    // SUMBU X

    const sumbuX = ubahKoordinat(0, 0);

    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, sumbuX.y);
    ctx.lineTo(lebar, sumbuX.y);
    ctx.stroke();


    // SUMBU Y

    ctx.beginPath();
    ctx.moveTo(sumbuX.x, 0);
    ctx.lineTo(sumbuX.x, tinggi);
    ctx.stroke();


    // ANGKA KOORDINAT

    ctx.fillStyle = "#777";
    ctx.font = "10px Arial";

    for (
        let x = Math.ceil(minX);
        x <= Math.floor(maxX);
        x++
    ) {

        const posisi = ubahKoordinat(x, 0);

        ctx.fillText(
            x,
            posisi.x + 3,
            posisi.y + 13
        );

    }


    for (
        let y = Math.ceil(minY);
        y <= Math.floor(maxY);
        y++
    ) {

        if (y === 0) {
            continue;
        }

        const posisi = ubahKoordinat(0, y);

        ctx.fillText(
            y,
            posisi.x + 5,
            posisi.y - 4
        );

    }


    // FUNGSI MENGGAMBAR BANGUN

    function gambarBangun(data, warna, warnaIsi) {

        if (!data || data.length < 3) {
            return;
        }

        ctx.beginPath();

        const awal = ubahKoordinat(
            data[0].x,
            data[0].y
        );

        ctx.moveTo(awal.x, awal.y);

        for (let i = 1; i < data.length; i++) {

            const posisi = ubahKoordinat(
                data[i].x,
                data[i].y
            );

            ctx.lineTo(posisi.x, posisi.y);

        }

        ctx.closePath();

        ctx.fillStyle = warnaIsi;
        ctx.fill();

        ctx.strokeStyle = warna;
        ctx.lineWidth = 3;
        ctx.stroke();


        // TITIK DAN LABEL

        data.forEach(function(titik, index) {

            const posisi = ubahKoordinat(
                titik.x,
                titik.y
            );

            ctx.beginPath();

            ctx.arc(
                posisi.x,
                posisi.y,
                5,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = warna;
            ctx.fill();

            ctx.fillStyle = warna;
            ctx.font = "bold 12px Arial";

            ctx.fillText(
                "P" + (index + 1),
                posisi.x + 8,
                posisi.y - 8
            );

        });

    }


    // BANGUN AWAL

    gambarBangun(
        titikAwal,
        "#2867d8",
        "rgba(40,103,216,0.12)"
    );


    // BANGUN HASIL ROTASI

    if (sudahDirotasi && titikVisual.length > 0) {

        gambarBangun(
            titikVisual,
            "#d92332",
            "rgba(217,35,50,0.15)"
        );

    }


    // PUSAT ROTASI

    const posisiPusat = ubahKoordinat(
        pusat.x,
        pusat.y
    );

    ctx.beginPath();

    ctx.arc(
        posisiPusat.x,
        posisiPusat.y,
        6,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#111";
    ctx.fill();

    ctx.fillStyle = "#111";
    ctx.font = "bold 12px Arial";

    ctx.fillText(
        "O",
        posisiPusat.x + 10,
        posisiPusat.y - 10
    );

}


// ========================================
// 8. ANIMASI ROTASI
// ========================================

function animasikanRotasi(sudut, durasi = 2000) {

    if (animasiFrame !== null) {

        cancelAnimationFrame(animasiFrame);

        animasiFrame = null;

    }

    const tombolPutar = document.getElementById("btnPutar");

    const tombolUlangi = document.getElementById(
        "btnUlangiAnimasi"
    );

    const status = document.getElementById(
        "statusAnimasi"
    );

    tombolPutar.disabled = true;

    tombolUlangi.hidden = true;

    status.textContent = "Bangun sedang berputar...";

    const waktuAwal = performance.now();


    function gerakkan(waktuSekarang) {

        const waktuBerjalan = waktuSekarang - waktuAwal;

        let progress = Math.min(
            waktuBerjalan / durasi,
            1
        );


        // GERAKAN DIPERHALUS

        let gerakanHalus;

        if (progress < 1) {

            gerakanHalus =
                0.5 - 0.5 * Math.cos(Math.PI * progress);

        } else {

            gerakanHalus = 1;

        }


        // SUDUT SAAT INI

        const sudutSaatIni = sudut * gerakanHalus;


        // MENGHITUNG KOORDINAT SEMENTARA

        titikVisual = hitungRotasi(
            titikAwal,
            pusat.x,
            pusat.y,
            sudutSaatIni
        );


        // MENGGAMBAR ULANG KANVAS

        gambarGrafik();


        // INFORMASI ANIMASI

        status.textContent =
            "Rotasi berlangsung: " +
            sudutSaatIni.toFixed(1) +
            "° dari " +
            sudut +
            "°";


        // MELANJUTKAN ANIMASI

        if (progress < 1) {

            animasiFrame = requestAnimationFrame(gerakkan);

        } else {

            titikVisual = titikHasil.slice();

            gambarGrafik();

            animasiFrame = null;

            tombolPutar.disabled = false;

            tombolUlangi.hidden = false;

            status.textContent =
                "✓ Rotasi selesai! Sudut akhir: " +
                sudut +
                "°";

        }

    }


    animasiFrame = requestAnimationFrame(gerakkan);

}


// ========================================
// 9. PEMBAHASAN OTOMATIS
// ========================================

function buatPembahasan(titikAwal, titikHasil, a, b, sudut) {

    const tempat = document.getElementById("pembahasan");

    const radian = sudut * Math.PI / 180;

    const cos = Math.cos(radian);

    const sin = Math.sin(radian);

    let isi = "<h3>Pembahasan Perhitungan</h3>";

    isi += "<p><b>Pusat rotasi:</b> (" + a + ", " + b + ")</p>";

    isi += "<p><b>Sudut rotasi:</b> " + sudut + "°</p>";

    isi += "<p><b>Nilai cos θ:</b> " + cos.toFixed(3) + "</p>";

    isi += "<p><b>Nilai sin θ:</b> " + sin.toFixed(3) + "</p>";

    isi += "<hr>";

    isi += "<p><b>Rumus yang digunakan:</b></p>";

    isi += "<p>x' = a + (x-a) cos θ - (y-b) sin θ</p>";

    isi += "<p>y' = b + (x-a) sin θ + (y-b) cos θ</p>";

    isi += "<hr>";


    for (let i = 0; i < titikAwal.length; i++) {

        const x = titikAwal[i].x;

        const y = titikAwal[i].y;

        const hasilX = titikHasil[i].x;

        const hasilY = titikHasil[i].y;


        const hitungX =
            a +
            (x - a) * cos -
            (y - b) * sin;

        const hitungY =
            b +
            (x - a) * sin +
            (y - b) * cos;


        isi += "<p><b>Titik P" + (i + 1) + "</b></p>";

        isi +=
            "Koordinat awal: (" +
            x +
            ", " +
            y +
            ")<br>";

        isi +=
            "x' = " +
            a +
            " + (" +
            x +
            "-" +
            a +
            ")(" +
            cos.toFixed(3) +
            ") - (" +
            y +
            "-" +
            b +
            ")(" +
            sin.toFixed(3) +
            ")<br>";

        isi +=
            "x' = " +
            hitungX.toFixed(3) +
            "<br>";

        isi +=
            "y' = " +
            b +
            " + (" +
            x +
            "-" +
            a +
            ")(" +
            sin.toFixed(3) +
            ") + (" +
            y +
            "-" +
            b +
            ")(" +
            cos.toFixed(3) +
            ")<br>";

        isi +=
            "y' = " +
            hitungY.toFixed(3) +
            "<br>";

        isi +=
            "<b>Bayangan P" +
            (i + 1) +
            " = (" +
            hasilX +
            ", " +
            hasilY +
            ")</b><br><br>";

    }


    isi +=
        "<b>Kesimpulan:</b> Setiap titik pada bangun telah " +
        "dirotasikan sebesar " +
        sudut +
        "° terhadap pusat (" +
        a +
        ", " +
        b +
        ").";


    tempat.innerHTML = isi;

}


// ========================================
// 10. MENAMPILKAN HASIL ROTASI
// ========================================

function tampilkanHasil() {

    const tempat = document.getElementById("hasil");

    let isi = "<h3>Koordinat Hasil Rotasi</h3>";

    titikHasil.forEach(function(titik, index) {

        isi +=
            "<p>P" +
            (index + 1) +
            "' = (" +
            titik.x +
            ", " +
            titik.y +
            ")</p>";

    });

    tempat.innerHTML = isi;

}


// ========================================
// 11. PROSES ROTASI
// ========================================

function prosesRotasi() {

    const error = document.getElementById("error");

    error.textContent = "";

    try {

        if (animasiFrame !== null) {

            cancelAnimationFrame(animasiFrame);

            animasiFrame = null;

        }


        const tombolPutar = document.getElementById("btnPutar");

        tombolPutar.disabled = false;


        const titik = bacaKoordinat();

        const a = Number(
            document.getElementById("pusatX").value
        );

        const b = Number(
            document.getElementById("pusatY").value
        );

        const inputSudut = document.getElementById("inputsudut");
        const sudut = Number(inputSudut.value);


        console.log("Elemen input:", inputSudut);
        console.log("Nilai asli input:", inputSudut.value);
        console.log("Nilai sudut yang dibaca:", sudut);
        if (!Number.isFinite(a) || !Number.isFinite(b)) {

            throw new Error(
                "Pusat rotasi harus berupa angka."
            );

        }


        if (!Number.isFinite(sudut)) {

            throw new Error(
                "Sudut rotasi harus berupa angka."
            );

        }


        if (Math.abs(sudut) > 360) {

            throw new Error(
                "Masukkan sudut antara -360° sampai 360°."
            );

        }


        // MENYIMPAN DATA

        titikAwal = titik;

        pusat = {
            x: a,
            y: b
        };


        // MENGHITUNG HASIL ROTASI

        titikHasil = hitungRotasi(
            titikAwal,
            a,
            b,
            sudut
        );


        // MENYIAPKAN ANIMASI

        titikVisual = titikAwal.slice();

        sudahDirotasi = true;

        sudutTarget = sudut;


        // MENAMPILKAN PEMBAHASAN

        buatPembahasan(
            titikAwal,
            titikHasil,
            a,
            b,
            sudut
        );


        // MENAMPILKAN HASIL

        tampilkanHasil();

        gambarGrafik();


        // MENJALANKAN ANIMASI

        animasikanRotasi(sudut);

    }

    catch (err) {

        error.textContent = err.message;

    }

}


// ========================================
// 12. TOMBOL PUTAR
// ========================================

document.getElementById("btnPutar").addEventListener(
    "click",
    prosesRotasi
);


// ========================================
// 13. TOMBOL PUTAR ULANG
// ========================================

document.getElementById("btnUlangiAnimasi").addEventListener(
    "click",
    function() {

        if (titikAwal.length === 0) {
            return;
        }

        titikVisual = titikAwal.slice();

        gambarGrafik();

        animasikanRotasi(sudutTarget);

    }
);


// ========================================
// 14. TOMBOL RESET
// ========================================

document.getElementById("btnReset").addEventListener(
    "click",
    function() {

        if (animasiFrame !== null) {

            cancelAnimationFrame(animasiFrame);

            animasiFrame = null;

        }


        titikVisual = [];

        titikHasil = [];

        sudahDirotasi = false;


        document.getElementById("btnPutar").disabled = false;

        document.getElementById("btnUlangiAnimasi").hidden = true;

        document.getElementById("statusAnimasi").textContent =
            "Siap melakukan rotasi.";


        document.getElementById("pusatX").value = 0;

        document.getElementById("pusatY").value = 0;

        document.getElementById("inputsudut").value = 90;


        document.getElementById("hasil").innerHTML = "";

        document.getElementById("pembahasan").innerHTML = "";

        document.getElementById("error").textContent = "";


        gambarGrafik();

    }
);


// ========================================
// 15. KUIS INTERAKTIF
// ========================================

const daftarSoal = [

    {
        pertanyaan:
            "Apa yang dimaksud dengan rotasi dalam transformasi geometri?",

        pilihan: [
            "Perubahan ukuran bangun",
            "Perputaran bangun terhadap titik pusat tertentu",
            "Pergeseran bangun",
            "Pencerminan bangun"
        ],

        jawaban: 1,

        pembahasan:
            "Rotasi merupakan transformasi yang memutar bangun terhadap pusat rotasi dengan sudut tertentu."
    },

    {
        pertanyaan:
            "Rotasi positif menunjukkan arah perputaran ...",

        pilihan: [
            "Searah jarum jam",
            "Berlawanan arah jarum jam",
            "Ke kanan",
            "Ke kiri"
        ],

        jawaban: 1,

        pembahasan:
            "Sudut positif menunjukkan perputaran berlawanan arah jarum jam."
    },

    {
        pertanyaan:
            "Bayangan titik (2,3) setelah rotasi 90° terhadap O(0,0) adalah ...",

        pilihan: [
            "(3,-2)",
            "(-2,-3)",
            "(-3,2)",
            "(2,-3)"
        ],

        jawaban: 2,

        pembahasan:
            "Rotasi 90° menggunakan rumus (x,y) menjadi (-y,x). Jadi hasilnya (-3,2)."
    },

    {
        pertanyaan:
            "Rotasi sebesar 180° terhadap O(0,0) mengubah titik (x,y) menjadi ...",

        pilihan: [
            "(y,x)",
            "(-x,-y)",
            "(-y,x)",
            "(x,-y)"
        ],

        jawaban: 1,

        pembahasan:
            "Rumus rotasi 180° terhadap O(0,0) adalah (x,y) menjadi (-x,-y)."
    },

    {
        pertanyaan:
            "Jika sebuah bangun dirotasikan, sifat yang tetap adalah ...",

        pilihan: [
            "Ukuran dan bentuk",
            "Posisi setiap titik",
            "Arah hadap bangun",
            "Koordinat setiap titik"
        ],

        jawaban: 0,

        pembahasan:
            "Rotasi mempertahankan bentuk, ukuran, panjang sisi, dan besar sudut bangun."
    }

];


let nomorSekarang = 0;

let skor = 0;

let jumlahBenar = 0;

let sudahMenjawab = false;


function tampilkanSoal() {

    sudahMenjawab = false;

    const soal = daftarSoal[nomorSekarang];

    document.getElementById("nomorSoal").textContent =
        "Soal " +
        (nomorSekarang + 1) +
        " dari " +
        daftarSoal.length;

    document.getElementById("skorSementara").textContent =
        "Skor: " + skor;


    document.getElementById("progressBar").style.width =
        (nomorSekarang / daftarSoal.length * 100) + "%";


    document.getElementById("pertanyaan").textContent =
        soal.pertanyaan;


    document.getElementById("feedback").textContent = "";


    const tempatPilihan = document.getElementById(
        "pilihanJawaban"
    );

    tempatPilihan.innerHTML = "";


    soal.pilihan.forEach(function(pilihan, index) {

        const tombol = document.createElement("button");

        tombol.className = "jawaban-btn";

        tombol.textContent =
            String.fromCharCode(65 + index) +
            ". " +
            pilihan;


        tombol.addEventListener("click", function() {

            periksaJawaban(index, tombol);

        });


        tempatPilihan.appendChild(tombol);

    });


    document.getElementById("btnBerikutnya").disabled = true;

    document.getElementById("btnBerikutnya").textContent =
        nomorSekarang === daftarSoal.length - 1
            ? "Lihat Hasil"
            : "Soal Berikutnya →";

}


function periksaJawaban(pilihan, tombolDipilih) {

    if (sudahMenjawab) {
        return;
    }

    sudahMenjawab = true;

    const soal = daftarSoal[nomorSekarang];

    const semuaTombol = document.querySelectorAll(".jawaban-btn");

    const feedback = document.getElementById("feedback");


    semuaTombol.forEach(function(tombol, index) {

        tombol.disabled = true;

        if (index === soal.jawaban) {

            tombol.classList.add("benar");

        }

    });


    if (pilihan === soal.jawaban) {

        skor += 20;

        jumlahBenar++;

        tombolDipilih.classList.add("benar");

        feedback.textContent =
            "✓ Benar! " + soal.pembahasan;

        feedback.style.color = "#28a745";

    } else {

        tombolDipilih.classList.add("salah");

        feedback.textContent =
            "✗ Belum tepat. " + soal.pembahasan;

        feedback.style.color = "#d92332";

    }


    document.getElementById("skorSementara").textContent =
        "Skor: " + skor;


    document.getElementById("btnBerikutnya").disabled = false;

}


// ========================================
// 16. SOAL BERIKUTNYA
// ========================================

document.getElementById("btnBerikutnya").addEventListener(
    "click",
    function() {

        if (!sudahMenjawab) {
            return;
        }

        nomorSekarang++;

        if (nomorSekarang < daftarSoal.length) {

            tampilkanSoal();

        } else {

            tampilkanHasilKuis();

        }

    }
);


// ========================================
// 17. HASIL AKHIR KUIS
// ========================================

function tampilkanHasilKuis() {

    document.getElementById("progressBar").style.width = "100%";

    document.getElementById("nomorSoal").textContent =
        "Kuis Selesai";


    document.getElementById("pertanyaan").textContent =
        "Hasil Evaluasi Pembelajaran";


    document.getElementById("pilihanJawaban").innerHTML = "";

    document.getElementById("feedback").textContent = "";

    document.getElementById("btnBerikutnya").hidden = true;


    const tempatHasil = document.getElementById("hasilKuis");

    tempatHasil.hidden = false;


    let pesan;

    if (skor >= 80) {

        pesan = "Luar biasa! Pemahamanmu sangat baik.";

    } else if (skor >= 60) {

        pesan = "Bagus! Terus tingkatkan pemahamanmu.";

    } else {

        pesan = "Tetap semangat! Pelajari kembali materi rotasi.";

    }


    tempatHasil.innerHTML =

        "<h2>" + skor + "</h2>" +

        "<h3>Skor Akhir</h3>" +

        "<p>Jawaban benar: " +
        jumlahBenar +
        " dari " +
        daftarSoal.length +
        " soal.</p>" +

        "<p>" + pesan + "</p>" +

        '<button class="primary-btn" onclick="ulangKuis()">' +
        "Ulangi Kuis" +
        "</button>";

}


// ========================================
// 18. MENGULANG KUIS
// ========================================

function ulangKuis() {

    nomorSekarang = 0;

    skor = 0;

    jumlahBenar = 0;

    sudahMenjawab = false;


    document.getElementById("btnBerikutnya").hidden = false;

    document.getElementById("hasilKuis").hidden = true;


    tampilkanSoal();

}


// ========================================
// 19. INISIALISASI WEBSITE
// ========================================

// Memuat bangun awal

tampilkanKoordinat();


// Menggambar bidang koordinat

gambarGrafik();


// Menampilkan soal pertama

tampilkanSoal();