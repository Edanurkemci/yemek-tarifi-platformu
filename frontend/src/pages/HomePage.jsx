import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [popularRecipes, setPopularRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const limit = 6;
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (search.trim()) params.set('q', search.trim());
        if (category !== 'all') params.set('category', category);

        const [allRes, popRes] = await Promise.all([
          apiRequest(`/recipes?${params.toString()}`),
          apiRequest('/recipes/popular').catch(() => ({ recipes: [] })),
        ]);
        if (!active) return;

        const list = Array.isArray(allRes) ? allRes : (allRes?.recipes || allRes?.data || []);
        const popList = Array.isArray(popRes) ? popRes : (popRes?.recipes || popRes?.data || []);
        const serverTotal = Number(allRes?.pagination?.totalPages || allRes?.totalPages || 0);

        setRecipes(list);
        setPopularRecipes(popList);
        setTotalPages(serverTotal > 0 ? serverTotal : Math.max(1, Math.ceil(list.length / limit)));
      } catch (err) {
        if (active) setError(err.message || 'Tarifler yuklenemedi.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, search, category]);

  const categories = useMemo(() => {
    const set = new Set(['Ana Yemek', 'Corba', 'Tatli', 'Salata']);
    recipes.forEach((r) => {
      if (r?.category) set.add(r.category);
    });
    return ['all', ...Array.from(set)];
  }, [recipes]);

  const visibleRecipes = activeTab === 'popular' ? popularRecipes : recipes;

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Tarifler</h1>
          <p className="muted-text">Topluluk tariflerini incele, ara, sayfalarda gez veya yeni tarif ekle.</p>
        </div>
        {isAuthenticated && (
          <Link to="/recipes/new" className="primary-link">+ Yeni Tarif</Link>
        )}
      </div>

      <div className="toolbar">
        <div className="tab-group">
          <button
            type="button"
            className={activeTab === 'all' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('all')}
          >
            Tum Tarifler ({recipes.length})
          </button>
          <button
            type="button"
            className={activeTab === 'popular' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setActiveTab('popular')}
          >
            En Cok Okunanlar ({popularRecipes.length})
          </button>
        </div>

        {activeTab === 'all' && (
          <div className="filter-group">
            <input
              type="search"
              placeholder="Tarif ara..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
            <select
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'Tum Kategoriler' : cat}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading && <p className="info-text">Tarifler yukleniyor...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && visibleRecipes.length === 0 && (
        <p className="muted-text">Gosterilecek tarif bulunamadi.</p>
      )}

      <div className="recipe-grid">
        {visibleRecipes.map((recipe) => (
          <article key={recipe.id} className="recipe-card">
            <div className="recipe-meta">
              {recipe.category && <span className="badge">{recipe.category}</span>}
              {recipe.prepTimeMinutes ? <span>{recipe.prepTimeMinutes} dk</span> : null}
            </div>
            <h2>
              <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
            </h2>
            <p className="recipe-desc">{recipe.description || 'Aciklama eklenmemis.'}</p>
            <div className="recipe-footer">
              <span>{recipe.author?.name || 'Anonim'}</span>
              <Link to={`/recipes/${recipe.id}`}>Detaya Git →</Link>
            </div>
          </article>
        ))}
      </div>

      {activeTab === 'all' && totalPages > 1 && (
        <div className="pagination-bar">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ← Onceki
          </button>
          <span>Sayfa {page} / {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Sonraki →
          </button>
        </div>
      )}
    </section>
  );
}
