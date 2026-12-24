const PALETTES = {
  "Ana Yemek": { bg1: "#2f6f4e", bg2: "#1f4d36", tag: "ANA YEMEK" },
  "Tatlı": { bg1: "#b85d3b", bg2: "#7d3820", tag: "TATLI" },
  "Çorba": { bg1: "#c48b28", bg2: "#8a5d12", tag: "ÇORBA" },
  "Hamur İşi": { bg1: "#9c6644", bg2: "#653e26", tag: "HAMUR İŞİ" },
  "Meze": { bg1: "#4f772d", bg2: "#2f4a19", tag: "MEZE" },
  "Zeytinyağlı": { bg1: "#386641", bg2: "#1f3d25", tag: "ZEYTİNYAĞLI" },
  "Kahvaltı": { bg1: "#d48c2a", bg2: "#965c11", tag: "KAHVALTI" },
  "Salata": { bg1: "#4a8f5c", bg2: "#275734", tag: "SALATA" },
  "İçecek": { bg1: "#2b6cb0", bg2: "#1a4373", tag: "İÇECEK" },
};

export function getRecipeImage(recipe = {}) {
  if (recipe.image_url && /^https?:\/\//i.test(recipe.image_url)) {
    return recipe.image_url;
  }
  const cat = recipe.category || "Ana Yemek";
  const p = PALETTES[cat] || { bg1: "#2f6f4e", bg2: "#1f4d36", tag: cat.toUpperCase() };
  const title = String(recipe.title || "Tarif").slice(0, 28).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const mins = recipe.prep_time_minutes ? `${recipe.prep_time_minutes} dk` : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="420" fill="url(#g)"/>
    <circle cx="690" cy="70" r="140" fill="#ffffff" fill-opacity="0.08"/>
    <circle cx="110" cy="390" r="160" fill="#000000" fill-opacity="0.12"/>
    <rect x="36" y="34" width="170" height="34" rx="17" fill="#ffffff" fill-opacity="0.18"/>
    <text x="121" y="57" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="1">${p.tag}</text>
    ${mins ? `<rect x="676" y="34" width="88" height="34" rx="17" fill="#000000" fill-opacity="0.28"/><text x="720" y="57" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600">${mins}</text>` : ""}
    <text x="36" y="345" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="700">${title}</text>
    <line x1="36" y1="368" x2="220" y2="368" stroke="#ffffff" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
