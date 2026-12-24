import fs from "node:fs";
import path from "node:path";

function patchFile(relPath, isDetail) {
  const full = path.join(process.cwd(), relPath);
  if (!fs.existsSync(full)) {
    console.log("Bulunamadı:", relPath);
    return;
  }

  let src = fs.readFileSync(full, "utf8");
  if (src.includes("getRecipeImage")) {
    console.log("Zaten ekli:", relPath);
    return;
  }

  src = "import { getRecipeImage } from '../utils/recipeImage';\n" + src;

  if (!isDetail) {
    src = src.replace(
      /(<article[^>]*>|<div[^>]*className=["'][^"']*(?:recipe-card|card)[^"']*["'][^>]*>)/,
      '$1\n          <img src={getRecipeImage(recipe)} alt={recipe.title} className="recipe-thumb" loading="lazy" />'
    );
  } else {
    src = src.replace(
      /(<h1[^>]*>)/,
      '<img src={getRecipeImage(recipe)} alt={recipe.title} className="recipe-detail-cover" />\n        $1'
    );
  }

  fs.writeFileSync(full, src, "utf8");
  console.log("Güncellendi:", relPath);
}

patchFile("src/pages/HomePage.jsx", false);
patchFile("src/pages/RecipeDetailPage.jsx", true);
