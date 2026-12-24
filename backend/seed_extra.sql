SET NAMES utf8mb4;

UPDATE recipes
SET description = CONCAT(title, ' için özenle hazırlanmış, dengeli lezzetli ev yapımı tarif.')
WHERE description IS NULL OR TRIM(description) = '' OR CHAR_LENGTH(TRIM(description)) < 12;

UPDATE recipes
SET instructions = 'Malzemeleri hazırlayın. Uygun kapta veya tencerede kontrollü şekilde hazırlayıp bekletmeden servis edin.'
WHERE instructions IS NULL OR TRIM(instructions) = '' OR CHAR_LENGTH(TRIM(instructions)) < 20;

INSERT INTO recipes (user_id, title, description, instructions, prep_time_minutes, category, view_count, created_at, updated_at)
SELECT * FROM (
  SELECT 1 AS user_id, 'Çoban Salata' AS title, 'İnce doğranmış domates, salatalık, biber ve zeytinyağlı klasik salata.' AS description, 'Domates, salatalık, sivri biber, soğan ve maydanozu küp doğrayın. Zeytinyağı, limon suyu, sumak ve tuzla karıştırıp servis edin.' AS instructions, 12 AS prep_time_minutes, 'Salata' AS category, 0 AS view_count, NOW() AS created_at, NOW() AS updated_at
  UNION ALL
  SELECT 2, 'Mevsim Salata', 'Marul, havuç ve mor lahanayla hazırlanan ferah yan tabak.', 'Marulları elinizle parçalayın, havuç ve mor lahanayı rendeleyin. Zeytinyağı ve nar ekşisiyle harmanlayın.', 10, 'Salata', 0, NOW(), NOW()
  UNION ALL
  SELECT 3, 'Sezar Salata', 'Kıtır kruton, parmesan ve kremalı soslu doyurucu salata.', 'Izgara tavuk dilimlerini marul, sarımsaklı kruton ve rendelenmiş parmesan ile buluşturup Sezar sos gezdirin.', 20, 'Salata', 0, NOW(), NOW()
  UNION ALL
  SELECT 4, 'Gavurdağı Salata', 'Ceviz, nar ekşisi ve ince kıyılmış domatesli yöresel salata.', 'Domates, salatalık, soğan ve maydanozu çok ince doğrayın. Kırılmış ceviz, zeytinyağı ve nar ekşisiyle karıştırın.', 15, 'Salata', 0, NOW(), NOW()
  UNION ALL
  SELECT 5, 'Kısır Salata', 'Limonlu, nar ekşili ve bol yeşillikli ince bulgur salatası.', 'İnce bulguru sıcak suyla şişirin. Salça, zeytinyağı, limon suyu, taze soğan ve maydanozla yoğurarak karıştırın.', 25, 'Salata', 0, NOW(), NOW()
  UNION ALL
  SELECT 1, 'Ev Yapımı Limonata', 'Taze limon, nane ve hafif şekerli ferahlatıcı içecek.', 'Limon kabuklarını şekerle ovup limon suyu ve soğuk suyla karıştırın. Nane yaprakları ve buzla servis edin.', 15, 'İçecek', 0, NOW(), NOW()
  UNION ALL
  SELECT 2, 'Köpüklü Ayran', 'Yoğurt, soğuk su ve tuzla hazırlanan geleneksel içecek.', 'Süzme veya ev yoğurdunu soğuk su ve tuzla blenderda veya çırpıcıyla köpürene kadar çırpıp soğuk servis edin.', 5, 'İçecek', 0, NOW(), NOW()
  UNION ALL
  SELECT 3, 'Soğuk Hibiskus Çayı', 'Ekşi-tatlı aromalı, tarçınlı ve buzlu bitki içeceği.', 'Hibiskus yapraklarını sıcak suda 8-10 dakika demleyip süzün. Tarçın çubuğu ve limon dilimleriyle soğutarak servis edin.', 12, 'İçecek', 0, NOW(), NOW()
  UNION ALL
  SELECT 4, 'Naneli Ayranlı Şalgam', 'Baharatlı ve ferahlatıcı alternatif soğuk içecek.', 'Soğuk şalgam suyunu bardaklara paylaştırın, üzerine ince kıyılmış taze nane ve buz ekleyip servis edin.', 5, 'İçecek', 0, NOW(), NOW()
  UNION ALL
  SELECT 5, 'Çilekli Milkshake', 'Çilek, süt ve vanilyalı dondurmayla kıvamlı içecek.', 'Dondurulmuş çilek, soğuk süt ve vanilyalı dondurmayı pürüzsüz olana kadar çekip bekletmeden servis edin.', 8, 'İçecek', 0, NOW(), NOW()
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM recipes r WHERE r.title = tmp.title);

SELECT category, COUNT(*) AS adet,
       SUM(CASE WHEN description IS NULL OR TRIM(description) = '' OR instructions IS NULL OR TRIM(instructions) = '' THEN 1 ELSE 0 END) AS bos_adet
FROM recipes
GROUP BY category
ORDER BY category;
