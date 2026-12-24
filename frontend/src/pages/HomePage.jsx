import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/useAuth';
import { useFavorites } from '../utils/favorites';
import { getRecipeImage, getRecipeFallbackSvg } from '../utils/recipeImage';

const CATEGORIES = ['Ana Yemek', 'Çorba', 'Tatlı', 'Salata', 'Kahvaltı', 'İçecek', 'Hamur İşi', 'Meze', 'Zeytinyağlı'];
const PAGE_SIZE = 12;
const TABS = [
  ['all', 'Tüm Tarifler'],
  ['popular', 'En Çok Okunanlar'],
  ['favorites', 'Favorilerim'],
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const { favorites, toggle } = useFavorites();
  const [recipes, setRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setError('');
      try {
        const params = new URLSearchParams();
        if (activeTab === 'all' && search.trim()) params.set('q', search.trim());
        if (activeTab === 'all' && category !== 'all') params.set('category', category);
        if (activeTab === 'all') {
          params.set('page', page);
          params.set('limit', PAGE_SIZE);
        }
        const path = activeTab === 'popular' ? '/recipes/popular' : `/recipes?${params}`;
        const res = await apiRequest(path);
        if (cancelled) return;
        setPageCount(res?.totalPages || 1);
        setRecipes(Array.isArray(res) ? res : res?.recipes || res?.data || []);
      } catch (err) {
        if (!cancelled) {
          setRecipes([]);
          setError(err.message || 'Tarifler yüklenemedi.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeTab, search, category, page]);

  const filtered = activeTab === 'favorites' ? recipes.filter((r) => favorites.includes(r.id)) : recipes;
  const totalPages = activeTab === 'all' ? pageCount : Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = activeTab === 'all' ? filtered : filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function changeTab(tab) {
    if (tab === activeTab) return;
    setLoading(true);
    setRecipes([]);
    setPage(1);
    setActiveTab(tab);
  }

  function goToPage(next) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Bugün ne pişirsek?</h1>
          <p className="muted-text">Topluluk tariflerini keşfet, favorilerine ekle, kendi tarifini paylaş.</p>
        </div>
        {isAuthenticated && <Link to="/recipes/new" className="primary-link">+ Yeni Tarif</Link>}
      </div>

      <div className="toolbar">
        <div className="tab-group">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" className={activeTab === key ? 'tab-btn active' : 'tab-btn'} onClick={() => changeTab(key)}>
              {label}{key === 'favorites' ? ` (${favorites.length})` : ''}
            </button>
          ))}
        </div>
        {activeTab === 'all' && (
          <div className="filter-group">
            <input type="search" placeholder="Tarif ara..." value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
            <select value={category} onChange={(e) => { setPage(1); setCategory(e.target.value); }}>
              <option value="all">Tüm Kategoriler</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading && <p className="info-text">Tarifler yükleniyor...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="muted-text">
          {activeTab === 'favorites' ? 'Henüz favori tarifin yok. Kalbe dokunarak ekleyebilirsin.' : 'Gösterilecek tarif bulunamadı.'}
        </p>
      )}

      <div className="recipe-grid">
        {visible.map((recipe) => (
          <article key={recipe.id} className="recipe-card">
            <Link to={`/recipes/${recipe.id}`}>
              <img
                src={getRecipeImage(recipe)}
                alt={recipe.title}
                className="recipe-thumb"
                loading="lazy"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getRecipeFallbackSvg(recipe); }}
              />
            </Link>
            <button type="button" className="fav-btn" aria-label="Favori" onClick={() => toggle(recipe.id)}>
              {favorites.includes(recipe.id) ? '\u2665' : '\u2661'}
            </button>
            <div className="recipe-body">
              <div className="recipe-meta">
                {recipe.category && <span className="badge">{recipe.category}</span>}
                {recipe.prepTimeMinutes ? <span>{recipe.prepTimeMinutes} dk</span> : null}
              </div>
              <h2><Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link></h2>
              <p className="recipe-desc">{recipe.description || 'Açıklama eklenmemiş.'}</p>
              <div className="recipe-footer">
                <span>{recipe.author?.name || 'Anonim'}</span>
                <Link to={`/recipes/${recipe.id}`}>Tarife Git →</Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination-bar">
          <button type="button" className="tab-btn" disabled={currentPage <= 1} onClick={() => goToPage(currentPage - 1)}>Önceki</button>
          <span>Sayfa {currentPage} / {totalPages}</span>
          <button type="button" className="tab-btn" disabled={currentPage >= totalPages} onClick={() => goToPage(currentPage + 1)}>Sonraki</button>
        </div>
      )}
    </section>
  );
}