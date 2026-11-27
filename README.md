# Template Landing Page Jasa Konsultan Statistika

Template landing page satu halaman untuk konsultan statistika, analis data, atau pengajar yang menawarkan jasa konsultasi, workshop, serta privat dan mentoring. Berbahasa Indonesia, tanpa framework, tanpa pelacak, dan bisa dibuka langsung tanpa proses build.

Semua isi di sini adalah **contoh** ("Nama Anda", "Logo Klien", angka "N+"). Ganti dengan data Anda sendiri.

## Isi halaman

- Hero dengan foto, angka ringkas, dan kredensial.
- Logo klien dan studi kasus dengan angka yang menghitung naik.
- Arsip pengalaman yang bisa dicari dan difilter.
- Layanan dalam tab, harga, FAQ, dan testimoni (carousel dan grid).
- Formulir kontak dengan validasi, simpan draf otomatis, dan jalur cadangan (Gmail, aplikasi email, salin ringkasan) bila pengiriman gagal.
- Dua tampilan: HP/tablet (sampai 960px) dan desktop (961px ke atas).

## Mulai cepat

```bash
git clone https://github.com/arifpramarta2025-source/landing-page-konsultan-statistika
cd landing-page-konsultan-statistika
python3 -m http.server 8000     # lalu buka http://localhost:8000
```

Membuka `index.html` langsung dari folder juga bisa, tetapi sebagian fitur (formulir, font) lebih baik dicoba lewat server lokal. Di server lokal, formulir sengaja tidak mengirim email dan hanya menyiapkan draf.

## Yang perlu Anda ganti

Cari komentar `GANTI` di `index.html`. Daftar lengkapnya:

| Apa | Di mana |
|---|---|
| Nama, peran, judul halaman, deskripsi | `index.html` (cari "Nama Anda"), data terstruktur JSON-LD di bagian `<head>` |
| Foto profil | `Foto/portrait-640.webp`, `portrait-960.webp`, `portrait-960.jpg`. `portrait-cutout-960.webp` adalah foto tanpa latar untuk desktop (PNG/WebP transparan 960×1440) |
| Pratinjau saat tautan dibagikan | `Aset/social-preview.jpg` (1200×630) |
| Ikon tab | `Aset/favicon-transparent-32.png`, `Aset/apple-touch-icon-transparent.png` |
| Logo klien | `Logo Klien/web/klien-1.webp` sampai `klien-4.webp` (2:1). Hapus bagian `client-logos` bila belum ada klien yang boleh disebut |
| Angka ringkas, kredensial, hasil kerja | `index.html`, bagian hero dan `case-studies` (angka "N" adalah penanda; isi dengan angka yang bisa Anda buktikan) |
| Riwayat pengalaman | `index.html`, bagian `experience-archive` |
| Layanan dan harga | `index.html`, bagian `features` dan `pricing`. Harga di sini hanya contoh |
| Testimoni | `Aset/js/testimoni.js` (gunakan kutipan nyata dan minta izin pemberinya) |
| Tautan LinkedIn, Tableau, Instagram | `index.html` (cari "username-anda") |
| Kebijakan privasi | `index.html`, bagian `#privasi` |

Jangan menampilkan angka, klien, atau testimoni yang tidak benar-benar Anda miliki.

## Mengaktifkan formulir

Formulir memakai [FormSubmit](https://formsubmit.co) (gratis, tanpa server).

1. Ganti `email-anda@contoh.com` dengan email Anda di dua tempat pada `index.html`: atribut `action` dan `data-form-endpoint` pada `<form id="contact-form">`. Ganti juga alamat cadangan di `Aset/js/formulir-kontak.js`.
2. Setelah situs tayang, kirim satu formulir uji. FormSubmit mengirim email aktivasi; klik tautannya satu kali.
3. Aktivasi berlaku per alamat dan domain, jadi ulangi bila domain berubah.

Perlu diketahui: FormSubmit tidak menjamin pengiriman. Email bisa masuk Spam, diblokir ekstensi atau jaringan pengunjung, atau tertunda. Karena itu formulir menyediakan jalur cadangan, dan sebaiknya Anda membuat filter di email agar kiriman FormSubmit selalu masuk Inbox. Alamat email Anda tertulis di HTML sehingga bisa dibaca bot; FormSubmit menyediakan kode acak sebagai pengganti alamat asli (lihat dokumentasinya).

## Deploy

Situs ini statis. Di Cloudflare Pages atau GitHub Pages: framework **None**, build command kosong, output directory `/`.

## Struktur

```
index.html            konten halaman
Aset/landing.css      gaya utama, diawali daftar isi bernomor dan catatan breakpoint
Aset/js/              satu file JavaScript per fitur
  navigasi.js  tab-layanan.js  testimoni.js  arsip-pengalaman.js
  formulir-kontak.js  animasi-gulir.js  angka-studi-kasus.js
  cta-melayang-hp.js  tombol-menu-hp.js
Aset/*.css, *.js      hero, logo klien, kursor hero
Aset/fonts/           font Plus Jakarta Sans (dihosting sendiri)
Foto/, Logo Klien/    gambar contoh
```

Buka `Aset/landing.css` dan baca daftar isi di bagian atas sebelum mengubah gaya. Bagian 14 sampai 16 menimpa bagian 1 sampai 13 untuk ukuran layar tertentu, jadi cari selector yang sama di sana bila sebuah nilai tampak tidak berlaku.

## Lisensi

MIT untuk kode (lihat `LICENSE`). Font Plus Jakarta Sans memakai SIL Open Font License. Gambar contoh di repo ini dibuat sebagai penampung dan bebas diganti.
