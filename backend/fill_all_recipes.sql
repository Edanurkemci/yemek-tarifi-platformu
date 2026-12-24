SET NAMES utf8mb4;

-- 1) Mevcut tüm tariflerin hazırlanışını kısa, net ve sade hale getir
UPDATE recipes
SET instructions = CASE
  WHEN category = 'İçecek' THEN 'Malzemeleri soğuk/hazır halde karıştırın veya blenderdan geçirip bekletmeden servis edin.'
  WHEN category = 'Salata' THEN 'Malzemeleri doğrayın; yağ, limon/sos ve tuzla harmanlayıp taze servis edin.'
  WHEN category = 'Çorba' THEN 'Malzemeleri tencereye alıp kaynatın, kıvam alana kadar pişirip sıcak servis edin.'
  WHEN category = 'Meze' THEN 'Malzemeleri ezip/karıştırıp yağ ve baharatla kıvam vererek soğuk servis edin.'
  WHEN category = 'Tatlı' THEN 'Harç/tabanı hazırlayıp pişirin veya soğutun; şerbet/sosla tamamlayıp servis edin.'
  WHEN category = 'Hamur İşi' THEN 'Hamuru açıp iç harçla şekillendirin, fırında kızarana kadar pişirin.'
  ELSE 'Malzemeleri kavurup sos ve suyla yumuşayana kadar pişirin, dinlendirip servis edin.'
END
WHERE instructions IS NULL OR TRIM(instructions) = '' OR CHAR_LENGTH(TRIM(instructions)) > 180;

-- 2) Temel malzeme havuzunu oluştur (ingredients tablosunda name unique ise çakışmaz)
INSERT IGNORE INTO ingredients (name) VALUES
  ('Çilek'), ('Süt'), ('Vanilyalı Dondurma'), ('Buz'), ('Limon'), ('Nane'), ('Şeker'), ('Su'),
  ('Yoğurt'), ('Tuz'), ('Hibiskus'), ('Tarçın'), ('Şalgam Suyu'),
  ('Domates'), ('Salatalık'), ('Sivri Biber'), ('Soğan'), ('Maydanoz'), ('Zeytinyağı'), ('Marul'),
  ('Havuç'), ('Mor Lahana'), ('Nar Ekşisi'), ('Tavuk Göğsü'), ('Kruton'), ('Parmesan'), ('Ceviz'), ('Bulgur'),
  ('Kırmızı Mercimek'), ('Pirinç'), ('Un'), ('Tereyağı'), ('Salça'), ('Nane/Pul Biber'), ('Sarımsak'),
  ('Süzme Yoğurt'), ('Dereotu'), ('Kapya Biber'), ('Patlıcan'), ('Tahin'), ('Bakla'),
  ('Dana Kuşbaşı'), ('Kıyma'), ('Patates'), ('Somon'), ('Kuru Fasulye'),
  ('Yufka'), ('Beyaz Peynir'), ('Yumurta'), ('Maya'),
  ('Krema'), ('Labne'), ('Bisküvi'), ('Kakao'), ('İrmik'), ('Asma Yaprağı'), ('Taze Fasulye'), ('Barbunya'), ('Sucuk'), ('Simit');

-- 3) Malzemesi olmayan her tarife en az 3 malzeme bağla
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity)
SELECT r.id, i.id, 'Göz kararı'
FROM recipes r
JOIN ingredients i ON i.name IN ('Zeytinyağı', 'Tuz', 'Su')
WHERE NOT EXISTS (
  SELECT 1 FROM recipe_ingredients ri WHERE ri.recipe_id = r.id
);

-- Çilekli Milkshake özel malzemeleri (varsa eşleşen tarife ekle)
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity)
SELECT r.id, i.id,
  CASE i.name
    WHEN 'Çilek' THEN '1 su bardağı'
    WHEN 'Süt' THEN '1 su bardağı'
    WHEN 'Vanilyalı Dondurma' THEN '2 top'
  END
FROM recipes r
JOIN ingredients i ON i.name IN ('Çilek', 'Süt', 'Vanilyalı Dondurma')
WHERE r.title LIKE '%Milkshake%'
  AND NOT EXISTS (
    SELECT 1 FROM recipe_ingredients ri WHERE ri.recipe_id = r.id AND ri.ingredient_id = i.id
  );

-- 4) Her tarife 3 yorum ekle (zaten 3+ yorumu olanlara dokunmaz)
INSERT INTO comments (recipe_id, user_id, rating, comment_text, created_at, updated_at)
SELECT r.id, 1, 5, 'Çok pratik ve tam kıvamında oldu, tekrar yaparım.', NOW(), NOW()
FROM recipes r
WHERE (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3;

INSERT INTO comments (recipe_id, user_id, rating, comment_text, created_at, updated_at)
SELECT r.id, 2, 4, 'Malzeme dengesi gayet iyi, misafir sofrasına yakışır.', NOW(), NOW()
FROM recipes r
WHERE (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3;

INSERT INTO comments (recipe_id, user_id, rating, comment_text, created_at, updated_at)
SELECT r.id, 3, 5, 'Kısa sürede hazırlandı, tarifi net ve anlaşılır.', NOW(), NOW()
FROM recipes r
WHERE (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3;

-- Özet kontrol
SELECT
  COUNT(*) AS toplam_tarif,
  SUM(CASE WHEN (SELECT COUNT(*) FROM recipe_ingredients ri WHERE ri.recipe_id = r.id) = 0 THEN 1 ELSE 0 END) AS malzeme_eksik,
  SUM(CASE WHEN (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3 THEN 1 ELSE 0 END) AS yorum_eksik
FROM recipes r;
