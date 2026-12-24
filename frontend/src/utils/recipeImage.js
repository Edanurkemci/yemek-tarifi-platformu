const DISK_SLUG_MAP = {
  "sutlac": "/images/recipes/sutlac.jpg",
  "omlet": "/images/recipes/peynirli-omlet.jpg",
  "makarna": "/images/recipes/kremali-mantarli-makarna.jpg",
  "pankek": "/images/recipes/krep.jpg",
  "limonata": "/images/recipes/ev-limonatasi.jpg",
  "cilekli-milkshake": "/images/recipes/cilekli-milkshake.jpg",
  "coban-salata": "/images/recipes/coban-salata.jpg",
  "mevsim-salata": "/images/recipes/salata.jpg",
  "sezar-salata": "/images/recipes/sezar-salata.jpg",
  "gavurdagi-salata": "/images/recipes/coban-salata.jpg",
  "kisir-salata": "/images/recipes/kisir.jpg",
  "ev-yapimi-limonata": "/images/recipes/ev-limonatasi.jpg",
  "kopuklu-ayran": "/images/recipes/kopuklu-ayran.jpg",
  "soguk-hibiskus-cayi": "/images/recipes/soguk-hibiskus-cayi.jpg",
  "naneli-ayranli-salgam": "/images/recipes/naneli-ayranli-salgam.jpg",
  "kiymali-pide": "/images/recipes/kiymali-pide.jpg",
  "peynirli-acma": "/images/recipes/acma.jpg",
  "haydari": "/images/recipes/haydari.jpg",
  "muhammara": "/images/recipes/muhammara.jpg",
  "atom": "/images/recipes/atom.jpg",
  "babagannus": "/images/recipes/babagannus.jpg",
  "fava": "/images/recipes/fava.jpg",
  "zeytinyagli-yaprak-sarma": "/images/recipes/yaprak-sarma.jpg",
  "zeytinyagli-taze-fasulye": "/images/recipes/zeytinyagli-taze-fasulye.jpg",
  "zeytinyagli-barbunya": "/images/recipes/zeytinyagli-barbunya.jpg",
  "zeytinyagli-kabak-cicegi-dolmasi": "/images/recipes/zeytinyagli-kabak-cicegi-dolmasi.jpg",
  "zeytinyagli-pirasa": "/images/recipes/zeytinyagli-pirasa.jpg",
  "sucuklu-yumurta": "/images/recipes/sucuklu-yumurta.jpg",
  "peynirli-omlet": "/images/recipes/peynirli-omlet.jpg",
  "simit-tabagi": "/images/recipes/simit-tabagi.jpg",
  "krep": "/images/recipes/krep.jpg",
  "patatesli-yumurta": "/images/recipes/patatesli-yumurta.jpg",
  "lahmacun": "/images/recipes/lahmacun.jpg",
  "hunkar-begendi": "/images/recipes/hunkar-begendi.jpg",
  "tavuk-sote": "/images/recipes/tavuk-sote.jpg",
  "izmir-kofte": "/images/recipes/izmir-kofte.jpg",
  "firinda-somon": "/images/recipes/firinda-somon.jpg",
  "kuru-fasulye": "/images/recipes/kuru-fasulye.jpg",
  "trilece": "/images/recipes/trilece.jpg",
  "kazandibi": "/images/recipes/kazandibi.jpg",
  "mozaik-pasta": "/images/recipes/mozaik-pasta.jpg",
  "irmik-helvasi": "/images/recipes/irmik-helvasi.jpg",
  "san-sebastian-cheesecake": "/images/recipes/tatli.jpg",
  "revani": "/images/recipes/revani.jpg",
  "humus": "/images/recipes/humus.jpg",
  "ispanakli-borek": "/images/recipes/ispanakli-borek.jpg",
  "karniyarik": "/images/recipes/karniyarik.jpg",
  "kremali-mantarli-makarna": "/images/recipes/kremali-mantarli-makarna.jpg",
  "firin-sutlac": "/images/recipes/sutlac.jpg",
  "zeytinyagli-enginar": "/images/recipes/zeytinyagli-enginar.jpg",
  "menemen": "/images/recipes/menemen.jpg",
  "mercimek-corbasi": "/images/recipes/mercimek-corbasi.jpg",
  "ezogelin-corbasi": "/images/recipes/ezogelin-corbasi.jpg",
  "yayla-corbasi": "/images/recipes/yayla-corbasi.jpg",
  "domates-corbasi": "/images/recipes/domates-corbasi.jpg",
  "sehriye-corbasi": "/images/recipes/sehriye-corbasi.jpg",
  "tarhana-corbasi": "/images/recipes/tarhana-corbasi.jpg",
  "su-boregi": "/images/recipes/su-boregi.jpg",
  "patatesli-pogaca": "/images/recipes/pogaca.jpg",
};

const CATEGORY_IMAGES = {
  "Ana Yemek": "/images/recipes/ana-yemek.jpg",
  "Tatlı": "/images/recipes/tatli.jpg",
  "Çorba": "/images/recipes/corba.jpg",
  "Hamur İşi": "/images/recipes/hamur-isi.jpg",
  "Meze": "/images/recipes/meze.jpg",
  "Zeytinyağlı": "/images/recipes/zeytinyagli.jpg",
  "Kahvaltı": "/images/recipes/kahvalti.jpg",
  "Salata": "/images/recipes/salata.jpg",
  "İçecek": "/images/recipes/icecek.jpg",
};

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
