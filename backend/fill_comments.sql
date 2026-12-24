SET NAMES utf8mb4;

INSERT INTO comments (recipe_id, user_id, rating, body, created_at, updated_at)
SELECT r.id, 1, 5, 'Çok pratik ve tam kıvamında oldu, tekrar yaparım.', NOW(), NOW()
FROM recipes r
WHERE (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3;

INSERT INTO comments (recipe_id, user_id, rating, body, created_at, updated_at)
SELECT r.id, 2, 4, 'Malzeme dengesi gayet iyi, misafir sofrasına yakışır.', NOW(), NOW()
FROM recipes r
WHERE (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3;

INSERT INTO comments (recipe_id, user_id, rating, body, created_at, updated_at)
SELECT r.id, 3, 5, 'Kısa sürede hazırlandı, tarifi net ve anlaşılır.', NOW(), NOW()
FROM recipes r
WHERE (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3;

SELECT
  COUNT(*) AS toplam_tarif,
  SUM(CASE WHEN (SELECT COUNT(*) FROM recipe_ingredients ri WHERE ri.recipe_id = r.id) = 0 THEN 1 ELSE 0 END) AS malzeme_eksik,
  SUM(CASE WHEN (SELECT COUNT(*) FROM comments c WHERE c.recipe_id = r.id) < 3 THEN 1 ELSE 0 END) AS yorum_eksik
FROM recipes r;
