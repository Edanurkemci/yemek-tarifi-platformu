const PALETTES = {
  "Ana Yemek": ["#2f6f4e", "#1f4d36", "ANA YEMEK"],
  "Tatlı": ["#b85d3b", "#7d3820", "TATLI"],
  "Çorba": ["#c48b28", "#8a5d12", "ÇORBA"],
  "Hamur İşi": ["#9c6644", "#653e26", "HAMUR İŞİ"],
  "Meze": ["#4f772d", "#2f4a19", "MEZE"],
  "Zeytinyağlı": ["#386641", "#1f3d25", "ZEYTİNYAĞLI"],
  "Kahvaltı": ["#d48c2a", "#965c11", "KAHVALTI"],
  "Salata": ["#4a8f5c", "#275734", "SALATA"],
  "İçecek": ["#2b6cb0", "#1a4373", "İÇECEK"],
};

export function slugifyRecipeTitle(title = "") {
  return String(title)
    .toLowerCase()
    .replaceAll("ç", "c")
    .replaceAll("ğ", "g")
    .replaceAll("ı", "i")
    .replaceAll("i̇", "i")
    .replaceAll("ö", "o")
    .replaceAll("ş", "s")
    .replaceAll("ü", "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getRecipeImage(recipe = {}) {
  const ownImage = recipe.imageUrl || recipe.image_url;
  if (ownImage && /^(https?:\/\/|\/)/i.test(ownImage)) return ownImage;
  return `/images/tarifler/${slugifyRecipeTitle(recipe.title)}.jpg`;
}

export function getRecipeFallbackSvg(recipe = {}) {
  const cat = recipe.category || "Ana Yemek";
  const [bg1, bg2, tag] = PALETTES[cat] || ["#2f6f4e", "#1f4d36", cat.toUpperCase()];
  const title = String(recipe.title || "Tarif")
    .slice(0, 28)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="360" fill="url(#g)"/>
    <text x="28" y="305" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">${title}</text>
    <text x="28" y="56" fill="#ffffff" fill-opacity="0.85" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600">${tag}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
