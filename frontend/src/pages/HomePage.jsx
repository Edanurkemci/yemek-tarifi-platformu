import { getRecipeImage, getRecipeFallbackSvg } from '../utils/recipeImage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/useAuth';

const BASE_CATEGORIES = ['Ana Yemek', 'Çorba', 'Tatlı', 'Salata', 'Kahvaltı', 'İçecek', 'Hamur İşi', 'Meze', 'Zeytinyağlı'];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [popularRecipes, setPopularRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const limit = 6;
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'all') return;
    let cancelled = false;

    async function loadAll() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (search.trim()) params.set('q', search.trim());
        if (category !== 'all') params.set('category', category);

        const res = await apiRequest(`/recipes?${params.toString()}`);
        if (cancelled || !mountedRef.current) return;

        const list = Array.isArray(res) ? res : (res?.recipes || res?.data || []);
        const pagination = res?.pagination || {};
        const serverTotal = Number(pagination.total ?? res?.total ?? 0);
        const serverTotalPages = Number(pagination.totalPages ?? res?.totalPages ?? 0);

        setRecipes(list);
        setTotalCount(serverTotal > 0 ? serverTotal : list.length);
        if (serverTotalPages > 0) {
          setTotalPages(serverTotalPages);
        } else if (serverTotal > 0) {
          setTotalPages(Math.max(1, Math.ceil(serverTotal / limit)));
        } else {
          setTotalPages(page > 1 && list.length === 0 ? page - 1 : 1);
        }
      } catch (err) {
        if (!cancelled && mountedRef.current) {
          setError(err.message || 'Tarifler yuklenemedi.');
        }
      } finally {
        if (!cancelled && mountedRef.current) {
          setLoading(false);
        }
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [activeTab, page, search, category]);

  useEffect(() => {
    if (activeTab !== 'popular') return;
    let cancelled = false;

    async function loadPopular() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/recipes/popular');
        if (cancelled || !mountedRef.current) return;
        const popList = Array.isArray(res) ? res : (res?.recipes || res?.data || []);
        setPopularRecipes(popList);
      } catch (err) {
        if (!cancelled && mountedRef.current) {
          setError(err.message || 'Populer tarifler yuklenemedi.');
        }
      } finally {
        if (!cancelled && mountedRef.current) {
          setLoading(false);
        }
      }
    }

    loadPopular();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const categories = useMemo(() => {
    const set = new Set(BASE_CATEGORIES);
    recipes.forEach((r) => {
      if (r?.category) set.add(r.category);
    });
    return ['all', ...Array.from(set)];
  }, [recipes]);

  const visibleRecipes = activeTab === 'popular' ? popularRecipes : recipes;

  function handleTabChange(nextTab) {
    if (nextTab === activeTab) return;
    setError('');
    setActiveTab(nextTab);
    if (nextTab === 'all') setPage(1);
  }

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
            onClick={() => handleTabChange('all')}
          >
            Tum Tarifler ({totalCount})
          </button>
          <button
            type="button"
            className={activeTab === 'popular' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => handleTabChange('popular')}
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
            {(search || category !== 'all') && (
              <button
                type="button"
                className="tab-btn"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                  setPage(1);
                }}
              >
                Temizle
              </button>
            )}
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
          <img src={getRecipeImage(recipe)} alt={recipe.title} className="recipe-thumb" loading="lazy"  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getRecipeFallbackSvg(recipe); }} />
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