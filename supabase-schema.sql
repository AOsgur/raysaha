-- =============================================
-- RAYSAHA VERİTABANI ŞEMASI
-- =============================================

-- Oyuncular
CREATE TABLE oyuncular (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ad TEXT NOT NULL,
  soyad TEXT NOT NULL,
  nickname TEXT,
  mevki TEXT NOT NULL CHECK (mevki IN ('kaleci', 'defans', 'ortaSaha', 'forvet')),
  mevki_detay TEXT,
  reyting INTEGER NOT NULL DEFAULT 50 CHECK (reyting >= 0 AND reyting <= 100),
  foto_ic_saha TEXT,
  foto_deplasman TEXT,
  telefon TEXT,
  notlar TEXT,
  aktif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Maçlar
CREATE TABLE maclar (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tarih DATE NOT NULL,
  saat TIME NOT NULL,
  konum TEXT,
  oyuncu_sayisi INTEGER NOT NULL DEFAULT 5 CHECK (oyuncu_sayisi IN (5, 6, 7, 8)),
  dizilis_a TEXT DEFAULT '2-2-1',
  dizilis_b TEXT DEFAULT '2-2-1',
  durum TEXT DEFAULT 'planlaniyor' CHECK (durum IN ('planlaniyor', 'kadrolar_hazir', 'oynandi')),
  takim_a_ad TEXT DEFAULT 'Çubuklu',
  takim_b_ad TEXT DEFAULT 'Beyaz',
  takim_a_renk TEXT DEFAULT '#E11D48',
  takim_b_renk TEXT DEFAULT '#2563EB',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Maç oyuncuları (hangi maçta, hangi takımda, saha pozisyonu)
CREATE TABLE mac_oyunculari (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  mac_id UUID NOT NULL REFERENCES maclar(id) ON DELETE CASCADE,
  oyuncu_id UUID NOT NULL REFERENCES oyuncular(id) ON DELETE CASCADE,
  takim TEXT NOT NULL CHECK (takim IN ('A', 'B', 'yedek')),
  pozisyon_x FLOAT DEFAULT 50,
  pozisyon_y FLOAT DEFAULT 50,
  mevki_mac TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(mac_id, oyuncu_id)
);

-- İstatistik view'ı
CREATE OR REPLACE VIEW oyuncu_istatistikleri AS
SELECT
  o.id,
  o.ad,
  o.soyad,
  o.nickname,
  o.mevki,
  o.mevki_detay,
  o.reyting,
  o.foto_ic_saha,
  o.foto_deplasman,
  o.aktif,
  COALESCE(COUNT(DISTINCT mo.mac_id), 0) AS toplam_mac,
  COALESCE(COUNT(DISTINCT CASE WHEN m.durum = 'oynandi' THEN mo.mac_id END), 0) AS oynanan_mac,
  MAX(m.tarih) AS son_mac_tarihi
FROM oyuncular o
LEFT JOIN mac_oyunculari mo ON o.id = mo.oyuncu_id AND mo.takim != 'yedek'
LEFT JOIN maclar m ON mo.mac_id = m.id
GROUP BY o.id, o.ad, o.soyad, o.nickname, o.mevki, o.mevki_detay, o.reyting, o.foto_ic_saha, o.foto_deplasman, o.aktif;

-- RLS (herkes okusun-yazsın, auth yok şimdilik)
ALTER TABLE oyuncular ENABLE ROW LEVEL SECURITY;
ALTER TABLE maclar ENABLE ROW LEVEL SECURITY;
ALTER TABLE mac_oyunculari ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_oyuncular" ON oyuncular FOR SELECT USING (true);
CREATE POLICY "public_write_oyuncular" ON oyuncular FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_oyuncular" ON oyuncular FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_oyuncular" ON oyuncular FOR DELETE USING (true);

CREATE POLICY "public_read_maclar" ON maclar FOR SELECT USING (true);
CREATE POLICY "public_write_maclar" ON maclar FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_maclar" ON maclar FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_maclar" ON maclar FOR DELETE USING (true);

CREATE POLICY "public_read_mac_oyunculari" ON mac_oyunculari FOR SELECT USING (true);
CREATE POLICY "public_write_mac_oyunculari" ON mac_oyunculari FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_mac_oyunculari" ON mac_oyunculari FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_mac_oyunculari" ON mac_oyunculari FOR DELETE USING (true);
