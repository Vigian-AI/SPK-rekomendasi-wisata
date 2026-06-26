-- ============================================================
-- Database: spk_kebumen
-- Prerequisites:
--   psql -U postgres
--   CREATE DATABASE spk_kebumen;
--   \c spk_kebumen
--   \i server/src/config/seed.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS destinations (
    id SERIAL PRIMARY KEY,
    destination_name VARCHAR(255) NOT NULL,
    description TEXT,
    longlat VARCHAR(100) NOT NULL,
    image VARCHAR(500),
    category VARCHAR(100),
    rating DECIMAL(3,2) DEFAULT 0.0,
    harga_tiket DECIMAL(12,2) DEFAULT 0,
    jumlah_pengunjung INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_category ON destinations(category);
CREATE INDEX IF NOT EXISTS idx_jumlah_pengunjung ON destinations(jumlah_pengunjung DESC);

INSERT INTO destinations (destination_name, description, longlat, image, category, rating, harga_tiket, jumlah_pengunjung) VALUES
('Pantai Menganti', 'Pantai eksotis dengan pasir putih dan ombak yang menenangkan. Terletak di Kecamatan Loano, Kabupaten Purworejo.', '-7.7365,109.3505', 'https://example.com/pantai-menganti.jpg', 'pantai', 4.5, 10000, 50000),
('Air Terjun Curug Sewu', 'Air terjun bertingkat yang memukau dengan ketinggian sekitar 100 meter. Terletak di kawasan pegunungan.', '-7.7012,109.3034', 'https://example.com/curug-sewu.jpg', 'alam', 4.3, 15000, 30000),
('Goa Jatijajar', 'Gua kapur alami dengan stalaktit dan stalagmit yang indah. Panjang gua mencapai 250 meter.', '-7.6815,109.2301', 'https://example.com/goa-jatijajar.jpg', 'alam', 4.4, 20000, 25000),
('Pantai Karangduwur', 'Pantai tersembunyi dengan tebing kapur menjulang tinggi. Indah untuk menikmati sunset.', '-7.7543,109.2890', 'https://example.com/pantai-karangduwur.jpg', 'pantai', 4.1, 10000, 40000),
('Bukit Terong Kebumen', 'Bukit dengan formasi batuan alam yang unik dan pemandangan perbukitan yang memukau.', '-7.6834,109.2654', 'https://example.com/bukit-terong.jpg', 'alam', 4.2, 5000, 35000),
('Pantai Rajegwesi', 'Pantai dengan pasir putih dan batu alam eksotis. Cocok untuk fishing dan camping.', '-7.7289,109.3156', 'https://example.com/pantai-rajegwesi.jpg', 'pantai', 4.3, 10000, 28000),
('Curug Kembar', 'Air terjun kembar yang mengalir di antara bebatuan granit. Suara air yang menenangkan.', '-7.6956,109.2845', 'https://example.com/curug-kembar.jpg', 'alam', 4.0, 15000, 20000),
('Pantai Srikandang', 'Pantai dengan ombak yang cocok untuk surfing. Banyak penginapan di sekitar pantai.', '-7.7234,109.3389', 'https://example.com/pantai-srikandang.jpg', 'pantai', 4.2, 10000, 32000),
('Makam Sunan Kalijaga', 'Objek religi bersejarah, wisata religi yang banyak dikunjungi warga dari berbagai daerah.', '-7.6890,109.2512', 'https://example.com/makam-sunan.jpg', 'religi', 4.7, 0, 80000),
('Taman Bunga Kemuning', 'Taman bunga beragam warna dengan suasana yang sejuk. Cocok untuk keluarga dan foto pre-wedding.', '-7.6543,109.2987', 'https://example.com/taman-kemuning.jpg', 'keluarga', 4.1, 5000, 22000),
('Museum Geologi Bandung', 'Museum dengan koleksi fosil dan mineral. Edukatif untuk anak-anak dan remaja.', '-7.6012,109.2845', 'https://example.com/museum-geologi.jpg', 'edukasi', 4.3, 10000, 15000),
('Pantai Wajak', 'Pantai dengan pasir hitam vulkanik yang unik. Pemandangan sunset yang spektakuler.', '-7.7456,109.3523', 'https://example.com/pantai-wajak.jpg', 'pantai', 3.9, 5000, 12000),
('Wana Wisata Grape Village', 'Kebun anggur dengan wisata petik. Dilengkapi area bersantai dan sajian kuliner lokal.', '-7.6123,109.3123', 'https://example.com/grape-village.jpg', 'kuliner', 4.4, 20000, 18000),
('Bukit Sekar Langit', 'Bukit dengan hamparan bunga edelweis. Indah saat musim berbunga.', '-7.6767,109.2734', 'https://example.com/sekar-langit.jpg', 'alam', 4.5, 23000, 27000),
('Pantai Gebang Arum', 'Pantai dengan pasir putih yang luas. Banyak pohon kelapa sepanjang bibir pantai.', '-7.7389,109.3678', 'https://example.com/pantai-gebang.jpg', 'pantai', 4.0, 10000, 15000),
('Terowonan Ambarawa', 'Terowongan kereta api bersejarah. Tempat favorit fotografi dan wisata sejarah.', '-7.6456,109.2912', 'https://example.com/terowongan.jpg', 'sejarah', 4.2, 15000, 22000),
('Dadapan Ecopark', 'Taman ekologis dengan berbagai aktivitas outbound. Ada wahana flying fox dan outbound.', '-7.6678,109.3056', 'https://example.com/dadapan.jpg', 'keluarga', 4.3, 18000, 16000),
('Pantai Srikandang Indah', 'Pantai dengan pasir biru kehijauan. Air laut jernih untuk berenang dan snorkeling.', '-7.7201,109.3412', 'https://example.com/pantai-srikandang2.jpg', 'pantai', 4.3, 8000, 23000),
('Candi Cangkuang', 'Candi Hindu bersejarah dari abad ke-8. Menjadi objek wisata religi dan budaya.', '-7.6567,109.2834', 'https://example.com/candi-cangkuang.jpg', 'sejarah', 4.4, 5000, 19000);

SELECT setval(pg_get_serial_sequence('destinations', 'id'), COALESCE((SELECT MAX(id) FROM destinations), 0) + 1, false);

CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    user_id VARCHAR(100) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_comments_destination ON comments(destination_id);

INSERT INTO comments (destination_id, user_id, comment) VALUES
(1, 'user1', 'Pantai yang sangat indah!'),
(1, 'user2', 'Ombaknya menenangkan, recommended.');

SELECT setval(pg_get_serial_sequence('comments', 'id'), COALESCE((SELECT MAX(id) FROM comments), 0) + 1, false);
