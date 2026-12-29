# DN Tech system design

> **Author:** Dozer
> **Date:** 2026-12-29

Satu sistem visual untuk semua halaman publik. Homepage sudah memakai sistem ini. Halaman lain mengikuti token, gutter, dan chrome yang sama, supaya header, isi, dan footer punya satu tepi kiri.

Sumber token: `src/styles/site-v4.css` pada `.public-shell--v4`.
Potongan katalog: `src/styles/site-system.css`.
Layout khusus homepage: `src/styles/homepage.css`, semua di bawah kelas `.hm`.

Folder `docs/` di root repo di-ignore Git, jadi dokumen ini disimpan di frontend supaya ikut ter-commit.

## Warna

| Token | Nilai | Pakai untuk |
| --- | --- | --- |
| `--primary` | `#1e3a8a` | Navy. Tombol, tautan aktif, band penutup |
| `--hero` | `#16357a` | Panggung benang di pembuka homepage |
| `--ink` | `#0f274f` | Footer dan teks utama |
| `--foreground` | `#0f274f` | Judul dan teks di latar terang |
| `--secondary` | `#1d4ed8` | Nomor urut dan label kecil |
| `--accent` | `#93c5fd` | Garis aksen, kicker di latar navy |
| `--background` | `#f4f7fb` | Bidang sheet untuk daftar dan katalog |
| `--surface` | `#ffffff` | Latar halaman dan header |
| `--muted` | `#4b5d78` | Teks pendukung |
| `--border` | `#d5deea` | Garis pemisah |
| `--border-strong` | `#b7c6da` | Garis yang lebih tegas |

Warna krem (`#f0ebe3`), oranye (`#f5a55c`), dan teal tidak dipakai di halaman publik.

## Huruf

Plus Jakarta Sans untuk semua teks, termasuk judul. Angka urut memakai `tabular-nums`, tanpa font monospace.

| Peran | Ukuran |
| --- | --- |
| Judul halaman | `clamp(2.1rem, 4.4vw, 3.5rem)`, tebal 700, rapat `-0.03em` |
| Judul section | `clamp(1.875rem, 3.4vw, 2.75rem)` |
| Kicker | `0.6875rem`, tebal 700, huruf besar, jarak huruf `0.22em` |
| Isi | `1rem` sampai `1.0625rem`, tinggi baris sekitar 1.6 |

## Layout

- Semua halaman publik full-bleed dan rata kiri.
- Gutter bersama: `clamp(1rem, 4vw, 3.5rem)`. Header, halaman, band penutup, dan footer memakai gutter ini.
- Di atas 1440px, ukuran dasar huruf ikut lebar layar, maksimal 22px (sekitar 1980px). Proporsi tetap seperti di 1440px.
- Halaman baca (privasi, syarat) boleh dibatasi lebar teks, tetapi tetap menempel ke gutter kiri.
- Halaman katalog memakai lebar penuh di dalam gutter.

## Bidang

Urutan yang dipakai berulang:

1. Putih untuk pembuka halaman.
2. Sheet (`#f4f7fb`) untuk daftar.
3. Navy (`#1e3a8a`) untuk ajakan di akhir halaman.
4. Ink (`#0f274f`) untuk footer.

## Komponen bersama

- **Header.** Putih, garis bawah `--border`, tinggi `4.25rem`.
- **Kicker.** `.dn-kicker`, garis pendek aksen di kiri.
- **Pembuka halaman.** `.dn-page-intro` atau `.dn-catalog__intro`. Satu `h1`, deskripsi paling lebar sekitar 38–42rem.
- **Filter.** `.dn-filter`. Tautan teks dengan garis bawah saat aktif.
- **Daftar.** `.dn-register`. Nomor, nama, deskripsi, aksi. Baris penuh, tanpa kartu.
- **Daftar artikel.** `.dn-posts`. Thumbnail 3:2, meta satu baris, judul, dan ringkasan paling banyak dua baris.
- **Penutup.** `.dn-convert-band`. Navy, rata kiri, satu tombol utama dan satu tautan kedua.
- **Footer.** Ink, judul kolom warna aksen.

## Homepage

Judul "Bisnis Makin Tumbuh, Sistem Jangan Ikut Berantakan" digambar langsung: benang yang kusut keluar sebagai tiga jalur lurus.

| Urutan | Section | Bidang | Bentuk |
| --- | --- | --- | --- |
| 1 | Hero | Putih | Judul besar dua baris, teks dan tombol di bawahnya |
| 2 | Jalur masalah | `--hero` | Benang SVG (`HomeStrands`) yang turun ke tiga kolom tautan |
| 3 | Produk | Putih, panel warna | Panel selebar layar. Produk unggulan terbuka, panel lain terbuka saat disorot |
| 4 | Layanan | Sheet | Daftar dua kolom bergaris: nama layanan dan kalimat pertama deskripsinya |
| 5 | Proses | Navy | Jadwal 12 kolom, satu batang per langkah |
| 6 | Keunggulan | Putih | Satu alasan seukuran poster, sisanya kecil |
| 7 | Harga | Sheet | Paket pertama lebar dan navy, lainnya putih |
| 8 | FAQ | Putih | Dua kolom yang membuka sendiri-sendiri |
| 9 | Kontak | Navy | Judul besar dan satu bar kanal kontak |

Gerak masuk hanya satu: benang tergambar sekali dari atas ke bawah. Animasi lain hanya untuk hover, fokus, dan buka-tutup. Panel produk melebar hanya di perangkat dengan hover. Di layar sentuh semuanya bertumpuk dan terbuka.

Posisi keluar benang di `HomeStrands.tsx` (`RAILS`) harus sama dengan `.hm-path__rails` di `homepage.css`.

## Status halaman

| Halaman | Status |
| --- | --- |
| `/` | Sudah memakai sistem ini |
| `/services` | Sudah memakai sistem ini |
| `/blog` | Filter dan daftar artikel sudah memakai sistem ini. Kategori dikelompokkan API ke daftar tetap di `backend/src/utils/blog-category.ts` |
| `/blog/[slug]` | Sudah memakai sistem ini. Judul dan isi mulai dari gutter yang sama. Daftar isi, artikel terkait, dan tautan lain di kolom kanan. Di layar kecil daftar isi ada di atas isi |
| `/faq` | Sudah memakai sistem ini. Pencarian dan topik di kiri (`.dn-help`), jawaban di kanan. Topik hanya tampil kalau ada lebih dari satu kategori |
| `/resources` | Sudah memakai sistem ini. Daftar `.dn-register` tanpa nomor. Filter jenis hanya tampil kalau ada lebih dari satu jenis. Newsletter tetap di bawah daftar |
| `/contact` | Sudah memakai sistem ini. Kanal di kiri, brief di kanan. Tombol langsung di bawah isian. Tidak ada band yang menaut lagi ke halaman ini |
| Halaman publik lain | Token, header, footer, gutter, dan band penutup sudah ikut. Isi halaman masih layout lama dan akan diselaraskan berikutnya |

Halaman detail `/services/[slug]` masih memakai pembuka dan panel lama. Warnanya sudah mengikuti token baru.

## Yang tidak diubah

- Admin tidak memakai `.public-shell--v4`, jadi tidak ikut skala dan palet publik.
