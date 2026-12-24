SET NAMES utf8mb4;

UPDATE recipes
SET description = CONCAT(title, ' için özenle hazırlanmış, dengeli lezzetli ev yapımı tarif.')
WHERE description IS NULL OR TRIM(description) = '' OR CHAR_LENGTH(TRIM(description)) < 12;

UPDATE recipes
SET instructions = 'Malzemeleri hazırlayın. Uygun tencere veya fırın kabında orta ateşte kontrollü şekilde pişirin. Dinlendirdikten sonra sıcak veya oda sıcaklığında servis edin.'
WHERE instructions IS NULL OR TRIM(instructions) = '' OR CHAR_LENGTH(TRIM(instructions)) < 20;

UPDATE recipes SET category = 'Tatlı' WHERE LOWER(category) IN ('tatli', 'tatlı');
UPDATE recipes SET category = 'Çorba' WHERE LOWER(category) IN ('corba', 'çorba');
UPDATE recipes SET category = 'Hamur İşi' WHERE LOWER(category) IN ('hamur isi', 'hamur işi');
UPDATE recipes SET category = 'Zeytinyağlı' WHERE LOWER(category) IN ('zeytinyagli', 'zeytinyağlı');
UPDATE recipes SET category = 'Kahvaltı' WHERE LOWER(category) IN ('kahvalti', 'kahvaltı');

INSERT INTO recipes (user_id, title, description, instructions, prep_time_minutes, category, view_count, created_at, updated_at)
SELECT t.user_id, t.title, t.description, t.instructions, t.prep_time_minutes, t.category, 0, NOW(), NOW()
FROM (
  SELECT 1 AS user_id, 'Hünkar Beğendi' AS title, 'Közlenmiş patlıcan beğendi yatağında sunulan dana kuşbaşı.' AS description, 'Patlıcanları közleyip un ve tereyağı ile beğendi yapın. Ayrı tavada mühürlediğiniz etleri domates ve salçayla pişirip beğendinin üzerine alın.' AS instructions, 55 AS prep_time_minutes, 'Ana Yemek' AS category
  UNION ALL SELECT 2, 'Tavuk Sote', 'Biber, domates ve kekik ile sotelenmiş yumuşak tavuk göğsü.', 'Küp doğranmış tavukları yüksek ateşte mühürleyin. Soğan, biber ve domatesi ekleyip baharatlarla suyunu çekene kadar pişirin.', 30, 'Ana Yemek'
  UNION ALL SELECT 3, 'İzmir Köfte', 'Fırında patates ve domates sosuyla pişen klasik köfte.', 'Baharatlı köfteleri şekillendirip hafif kızartın. Dilimlenmiş patateslerle tepsiye dizip salçalı sos ekleyerek fırınlayın.', 45, 'Ana Yemek'
  UNION ALL SELECT 4, 'Fırında Somon', 'Limon, sarımsak ve dereotuyla fırınlanmış yağlı somon.', 'Somon dilimlerini zeytinyağı, limon kabuğu, sarımsak ve tuz ile marine edin. 200 derecede 18-20 dakika pişirin.', 25, 'Ana Yemek'
  UNION ALL SELECT 5, 'Kuru Fasulye', 'Tereyağı ve biber salçasıyla ağır ağır pişen geleneksel yemek.', 'Bir gece önceden ıslatılmış fasulyeleri haşlayın. Soğan ve salçayı kavurup sıcak suyla yumuşayana kadar pişirin.', 60, 'Ana Yemek'

  UNION ALL SELECT 1, 'Trileçe', 'Karamel soslu ve hafif sütlü şerbetli kek tatlısı.', 'Yumuşak pandispanyayı üç sütlü karışımla ıslatın. Üzerine çırpılmış krema ve soğumuş karamel sos döküp buzdolabında dinlendirin.', 45, 'Tatlı'
  UNION ALL SELECT 2, 'Kazandibi', 'Altı hafif karamelize edilmiş kıvamlı sütlü tatlı.', 'Süt, nişasta, pirinç unu ve şekeri koyulaşana kadar pişirin. Yağlanmış tepside tabanını yakarak soğumaya bırakın ve rulo sarın.', 40, 'Tatlı'
  UNION ALL SELECT 3, 'Mozaik Pasta', 'Bisküvi, kakao ve tereyağı ile pratik soğuk pasta.', 'Eritilmiş tereyağı, süt, kakao ve pudra şekerini karıştırın. Kırılmış bisküvilerle harmanlayıp streç filmle şekil verin.', 20, 'Tatlı'
  UNION ALL SELECT 4, 'İrmik Helvası', 'Kavrulmuş çam fıstıklı ve tarçınlı geleneksel tatlı.', 'Tereyağında fıstık ve irmiği rengi dönene kadar kavurun. Sıcak süt-şeker şerbetini ekleyip demlendirerek servis edin.', 25, 'Tatlı'
  UNION ALL SELECT 5, 'San Sebastian Cheesecake', 'Yüksek ısıda dışı karamelize, içi akışkan fırın tatlısı.', 'Labne, krema, şeker ve yumurtayı pürüzsüz çırpın. Yağlı kağıt serili kalıpta 230 derecede üzeri kızarana kadar pişirin.', 50, 'Tatlı'

  UNION ALL SELECT 1, 'Ezogelin Çorbası', 'Nane, pul biber ve domatesli yöresel başlangıç çorbası.', 'Kırmızı mercimek, pirinç, bulgur ve salçayı birlikte pişirin. Üzerine tereyağlı nane ve pul biber sosu gezdirin.', 35, 'Çorba'
  UNION ALL SELECT 2, 'Yayla Çorbası', 'Yoğurt, pirinç ve kuru naneli ferahlatıcı çorba.', 'Pirinçleri suyla haşlayın. Yoğurt, un ve yumurta sarısından hazırladığınız terbiyeyi ılıştırarak ekleyip kaynayana kadar karıştırın.', 30, 'Çorba'
  UNION ALL SELECT 3, 'Domates Çorbası', 'Közlenmiş domates ve rendelenmiş kaşarlı klasik çorba.', 'Domates, soğan ve sarımsağı kavurup unla kıvam verin. Blenderdan geçirip sıcak servis edin.', 30, 'Çorba'
  UNION ALL SELECT 4, 'Şehriye Çorbası', 'Et suyu ve maydanozla hazırlanan hafif arpa şehriyeli çorba.', 'Salça ve tereyağını kavurup et suyu ekleyin. Şehriyeleri ekleyip yumuşayana kadar pişirin.', 20, 'Çorba'
  UNION ALL SELECT 5, 'Tarhana Çorbası', 'Sarımsaklı ve salçalı geleneksel kış çorbası.', 'Toz veya ufalanmış tarhanayı soğuk suda açın. Salça ve tereyağı eşliğinde sürekli karıştırarak pişirin.', 25, 'Çorba'

  UNION ALL SELECT 1, 'Su Böreği', 'Haşlanmış yufka katmanları ve peynirli tepsi böreği.', 'Yufkaları kaynar suda haşlayıp soğuk suya şoklayın. Tereyağı ve beyaz peynirle kat kat dizip fırınlayın.', 65, 'Hamur İşi'
  UNION ALL SELECT 2, 'Patatesli Poğaça', 'Yumuşak mayalı hamurlu, baharatlı patates dolgulu poğaça.', 'Mayalı hamuru ikiye katlanana kadar dinlendirin. Haşlanmış patates harcıyla doldurup yumurta sarısı sürerek pişirin.', 45, 'Hamur İşi'
  UNION ALL SELECT 3, 'Lahmacun', 'İnce açılmış hamur üzerinde kıymalı ve sebzeli harç.', 'Kıyma, kapya biber, maydanoz ve baharatları yoğurun. İnce açtığınız hamurun üzerine yayıp yüksek ısıda pişirin.', 40, 'Hamur İşi'
  UNION ALL SELECT 4, 'Peynirli Açma', 'Tel tel ayrılan yumuşak katmanlı tuzlu hamur işi.', 'Süt, maya ve yağla yoğrulan hamuru şeritler halinde burup tepsi mayasına bırakın. Fırında altın rengi alana kadar pişirin.', 50, 'Hamur İşi'
  UNION ALL SELECT 5, 'Kıymalı Pide', 'Kenarları kıtır, içi sulu geleneksel fırın pidesi.', 'Mayalı hamuru oval açıp kıymalı harçla doldurun. Kenarlarını kıvırıp tereyağı sürerek pişirin.', 45, 'Hamur İşi'

  UNION ALL SELECT 1, 'Haydari', 'Süzme yoğurt, sarımsak, dereotu ve kuru naneli meze.', 'Süzme yoğurdu ezilmiş sarımsak ve zeytinyağıyla çırpın. Dereotu ve nane ekleyerek soğuk servis edin.', 10, 'Meze'
  UNION ALL SELECT 2, 'Muhammara', 'Kapya biber, ceviz ve nar ekşili yoğun meze.', 'Közlenmiş biber, ceviz, galeta unu ve nar ekşisini robotra çekin. Üzerine zeytinyağı gezdirin.', 15, 'Meze'
  UNION ALL SELECT 3, 'Atom', 'Süzme yoğurt üzerinde kızdırılmış acı biberli meze.', 'Süzme yoğurdu tabağa yayın. Tereyağında kavrulmuş kurutulmuş acı biber ve sarımsağı üzerine dökün.', 10, 'Meze'
  UNION ALL SELECT 4, 'Babagannuş', 'Közlenmiş patlıcan, tahin ve limonlu aromatik meze.', 'Közlenmiş patlıcanları ince kıyıp tahin, limon suyu ve sarımsakla karıştırın.', 20, 'Meze'
  UNION ALL SELECT 5, 'Fava', 'Bakla, dereotu ve zeytinyağı ile hazırlanan pürüzsüz meze.', 'Kuru baklayı soğan ve zeytinyağıyla yumuşayana kadar pişirin. Blenderdan geçirip kalıpta soğutun.', 40, 'Meze'

  UNION ALL SELECT 1, 'Zeytinyağlı Yaprak Sarma', 'Limonlu, pirinçli ve kuş üzümlü asma yaprağı sarması.', 'Soğan, pirinç, dereotu ve baharatlarla iç hazırlayın. Yapraklara sarıp zeytinyağı ve limon dilimleriyle ağır pişirin.', 60, 'Zeytinyağlı'
  UNION ALL SELECT 2, 'Zeytinyağlı Taze Fasulye', 'Domates ve sarımsakla kısık ateşte pişen yaz yemeği.', 'Ayıklanmış fasulyeleri soğan ve domatesle tencereye alın. Zeytinyağı ekleyip kendi suyunda yumuşatın.', 40, 'Zeytinyağlı'
  UNION ALL SELECT 3, 'Zeytinyağlı Barbunya', 'Havuç ve patatesli, soğuk servis edilen klasik tarif.', 'Barbunyaları doğranmış havuç, patates ve sarımsakla tencereye dizin. Zeytinyağı ve tuz ekleyip pişirin.', 50, 'Zeytinyağlı'
  UNION ALL SELECT 4, 'Zeytinyağlı Kabak Çiçeği Dolması', 'Otlu ve pirinçli harçla doldurulmuş narin dolma.', 'Temizlenmiş kabak çiçeklerini pirinçli içle gevşekçe doldurun. Kısık ateşte zeytinyağı ve limonla pişirin.', 35, 'Zeytinyağlı'
  UNION ALL SELECT 5, 'Zeytinyağlı Pırasa', 'Havuç ve limon suyu ile dengelenmiş hafif sebze yemeği.', 'Dilimlenen pırasa ve havuçları pirinçle birlikte zeytinyağında yumuşayana kadar pişirin.', 35, 'Zeytinyağlı'

  UNION ALL SELECT 1, 'Sucuklu Yumurta', 'Dilimlenmiş kasap sucuğu ile tavada pişen klasik kahvaltılık.', 'Sucukları yağını bırakana kadar kavurun. Üzerine yumurtaları kırıp beyazları pişene kadar bekleyin.', 10, 'Kahvaltı'
  UNION ALL SELECT 2, 'Peynirli Omlet', 'Tereyağında çırpılmış, taze otlu yumuşak omlet.', 'Yumurtaları süt ve tuzla çırpın. Tavada tereyağını eritip karışımı dökün, peynir ekleyip katlayın.', 10, 'Kahvaltı'
  UNION ALL SELECT 3, 'Simit Tabağı', 'Taze simit, beyaz peynir, zeytin ve domatesli kahvaltı.', 'Sıcak simitleri kahvaltılık peynir, zeytin, domates ve salatalık eşliğinde servis edin.', 10, 'Kahvaltı'
  UNION ALL SELECT 4, 'Krep', 'İnce dökülmüş, bal veya reçelle sunulan kahvaltı krepi.', 'Un, süt, yumurta ve bir tutam tuzu pürüzsüz çırpın. Yapışmaz tavada arkalı önlü pişirin.', 20, 'Kahvaltı'
  UNION ALL SELECT 5, 'Patatesli Yumurta', 'Küp doğranmış patates ve baharatlarla doyurucu tava.', 'Patatesleri altın rengi alana kadar kavurun. Yumurtaları ekleyip karıştırarak veya göz göz pişirin.', 20, 'Kahvaltı'
) AS t
WHERE NOT EXISTS (SELECT 1 FROM recipes r WHERE r.title = t.title);

SELECT category, COUNT(*) AS adet,
       SUM(CASE WHEN description IS NULL OR TRIM(description) = '' OR instructions IS NULL OR TRIM(instructions) = '' THEN 1 ELSE 0 END) AS bos_adet
FROM recipes
GROUP BY category
ORDER BY category;
