import { getRecipeImage, getRecipeFallbackSvg } from '../utils/recipeImage';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/useAuth';

function toSteps(text = '') {
  let parts = String(text).split(/\n+/).filter((p) => p.trim());
  if (parts.length === 1) parts = parts[0].split(/(?<=\D[.!?])\s+/);
  return parts.map((p) => p.replace(/^\s*\d+\s*[.)-]\s*/, '').trim()).filter(Boolean);
}

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [commentBody, setCommentBody] = useState('');
  const [rating, setRating] = useState(5);
  const [commentError, setCommentError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const confirmDelete = confirmDeleteId === id;
  const [deleting, setDeleting] = useState(false);

  const loadDetail = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const res = await apiRequest(`/recipes/${id}`);
        if (signal?.aborted) return;
        const data = res?.recipe || res?.data || res;
        setRecipe(data);
      } catch (err) {
        if (!signal?.aborted) {
          setError(err.message || 'Tarif detayi yuklenemedi.');
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = { aborted: false };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDetail({ signal: controller });
    return () => {
      controller.aborted = true;
    };
  }, [loadDetail]);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    setCommentError('');
    const cleanBody = commentBody.trim();
    if (cleanBody.length < 2) {
      setCommentError('Yorum en az 2 karakter olmalidir.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/recipes/${id}/comments`, {
        method: 'POST',
        body: { body: cleanBody, rating: Number(rating) },
      });
      setCommentBody('');
      setRating(5);
      await loadDetail({ silent: true });
    } catch (err) {
      setCommentError(err.message || 'Yorum gonderilemedi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDeleteId(id);
      return;
    }
    setDeleting(true);
    setError('');
    try {
      await apiRequest(`/recipes/${id}`, { method: 'DELETE' });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Tarif silinemedi.');
      setDeleting(false);
    }
  }

  if (loading) return <p className="info-text">Tarif detayi yukleniyor...</p>;
  if (error && !recipe) return <p className="error-text">{error}</p>;
  if (!recipe) return <p className="muted-text">Tarif bulunamadi.</p>;

  const ownerId = recipe.userId ?? recipe.authorId ?? recipe.author?.id;
  const isOwner = Boolean(user?.id && ownerId && Number(user.id) === Number(ownerId));
  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const comments = Array.isArray(recipe.comments) ? recipe.comments : [];

  return (
    <article className="detail-card">
      <div className="detail-header">
        <div>
          <Link to="/" className="back-link">← Tariflere Don</Link>
          <img src={getRecipeImage(recipe)} alt={recipe.title} className="recipe-detail-cover"  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getRecipeFallbackSvg(recipe); }} />
        <h1>{recipe.title}</h1>
          <p className="muted-text">
            {recipe.author?.name ? `${recipe.author.name} • ` : ''}
            {recipe.category || 'Genel'} • {recipe.prepTimeMinutes || 0} dk •{' '}
            Puan: {recipe.averageRating ?? 'Henuz yok'} ({recipe.commentCount ?? comments.length} yorum)
          </p>
        </div>
        {isOwner && (
          <div className="filter-group">
            {confirmDelete && (
              <button
                type="button"
                className="tab-btn"
                disabled={deleting}
                onClick={() => setConfirmDeleteId(null)}
              >
                Vazgec
              </button>
            )}
            <button
              type="button"
              className="danger-btn"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? 'Siliniyor...' : confirmDelete ? 'Evet, Sil' : 'Tarifi Sil'}
            </button>
          </div>
        )}
      </div>

      {error && <p className="error-text">{error}</p>}
      <p className="recipe-desc">{recipe.description}</p>

      <h2>Malzemeler</h2>
      {ingredients.length === 0 ? (
        <p className="muted-text">Malzeme listesi eklenmemis.</p>
      ) : (
        <ul className="ingredient-list">
          {ingredients.map((item, idx) => (
            <li key={item.id || idx}>
              {item.name} {item.quantity ? `- ${item.quantity}` : ''} {item.unit || ''}
            </li>
          ))}
        </ul>
      )}

      <h2>Hazirlanis</h2>
      <ol className="instructions-text">
        {toSteps(recipe.instructions).map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>

      <section className="comments-section">
        <h2>Yorumlar ve Puanlar {refreshing ? '(Guncelleniyor...)' : ''}</h2>
        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <label>
              Puan (1-5)
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} / 5</option>
                ))}
              </select>
            </label>
            <label>
              Yorumun
              <textarea
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Tarif hakkindaki deneyimini paylas..."
              />
            </label>
            {commentError && <p className="error-text">{commentError}</p>}
            <button type="submit" disabled={submitting}>
              {submitting ? 'Gonderiliyor...' : 'Yorum Ekle'}
            </button>
          </form>
        ) : (
          <p className="muted-text">
            Yorum ve puan eklemek icin <Link to="/login">giris yap</Link>.
          </p>
        )}

        {comments.length === 0 ? (
          <p className="muted-text">Henuz yorum yapilmamis.</p>
        ) : (
          <ul className="comment-list">
            {comments.map((c, idx) => (
              <li key={c.id || idx} className="comment-item">
                <div className="comment-meta">
                  <strong>{c.author?.name || 'Kullanici'}</strong>
                  <span>{c.rating ? `${c.rating}/5` : ''}</span>
                </div>
                <p>{c.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
          {user && (user.role === 'admin' || user.id === ownerId) && (
        <Link to={`/recipes/${id}/edit`}>Tarifi Duzenle</Link>
      )}
</article>
);
}