import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/useAuth';
import { useFavorites } from '../utils/favorites';
import { scaleQuantity } from '../utils/scaleQuantity';
import { getRecipeImage, getRecipeFallbackSvg } from '../utils/recipeImage';

function toSteps(text = '') {
  let parts = String(text).split(/\n+/).filter((p) => p.trim());
  if (parts.length === 1) parts = parts[0].split(/(?<=\D[.!?])\s+/);
  return parts.map((p) => p.replace(/^\s*\d+\s*[.)-]\s*/, '').trim()).filter(Boolean);
}

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { favorites, toggle } = useFavorites();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [factor, setFactor] = useState(1);
  const [commentBody, setCommentBody] = useState('');
  const [rating, setRating] = useState(5);
  const [commentError, setCommentError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const confirmDelete = confirmDeleteId === id;

  const loadDetail = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await apiRequest(`/recipes/${id}`);
        if (signal?.aborted) return;
        setRecipe(res?.recipe || res?.data || res);
      } catch (err) {
        if (!signal?.aborted) setError(err.message || 'Tarif detayı yüklenemedi.');
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = { aborted: false };
    loadDetail({ signal: controller });
    return () => {
      controller.aborted = true;
    };
  }, [loadDetail]);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    setCommentError('');
    const body = commentBody.trim();
    if (body.length < 2) {
      setCommentError('Yorum en az 2 karakter olmalıdır.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest(`/recipes/${id}/comments`, { method: 'POST', body: { body, rating: Number(rating) } });
      setCommentBody('');
      setRating(5);
      await loadDetail({ silent: true });
    } catch (err) {
      setCommentError(err.message || 'Yorum gönderilemedi.');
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
    try {
      await apiRequest(`/recipes/${id}`, { method: 'DELETE' });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Tarif silinemedi.');
      setDeleting(false);
    }
  }

  if (loading) return <p className="info-text">Tarif detayı yükleniyor...</p>;
  if (error && !recipe) return <p className="error-text">{error}</p>;
  if (!recipe) return <p className="muted-text">Tarif bulunamadı.</p>;

  const ownerId = recipe.userId ?? recipe.authorId ?? recipe.author?.id;
  const canManage = Boolean(user) && (user.role === 'admin' || Number(user.id) === Number(ownerId));
  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const comments = Array.isArray(recipe.comments) ? recipe.comments : [];

  return (
    <article className="detail-card">
      <Link to="/" className="back-link">Tariflere Dön</Link>
      <img src={getRecipeImage(recipe)} alt={recipe.title} className="recipe-detail-cover" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getRecipeFallbackSvg(recipe); }} />
      <h1>{recipe.title}</h1>
      <p className="muted-text">
        {recipe.author?.name ? `${recipe.author.name} | ` : ''}
        {recipe.category || 'Genel'} | {recipe.prepTimeMinutes || 0} dk | Puan: {recipe.averageRating ?? 'Henüz yok'} ({recipe.commentCount ?? comments.length} yorum)
      </p>
      <div className="detail-actions">
        <button type="button" className="fav-btn" onClick={() => toggle(recipe.id)}>
          {favorites.includes(recipe.id) ? '\u2665 Favorilerimde' : '\u2661 Favorilere Ekle'}
        </button>
        {canManage && (
          <>
            <Link to={`/recipes/${id}/edit`} className="primary-link">Tarifi Düzenle</Link>
            <button type="button" className="danger-btn" disabled={deleting} onClick={handleDelete}>
              {deleting ? 'Siliniyor...' : confirmDelete ? 'Evet, Sil' : 'Tarifi Sil'}
            </button>
            {confirmDelete && (
              <button type="button" className="tab-btn" onClick={() => setConfirmDeleteId(null)}>Vazgeç</button>
            )}
          </>
        )}
      </div>

      {error && <p className="error-text">{error}</p>}
      <p className="recipe-desc">{recipe.description}</p>

      <h2>Malzemeler</h2>
      {ingredients.length === 0 ? (
        <p className="muted-text">Malzeme listesi eklenmemiş.</p>
      ) : (
        <>
          <div className="servings">
            <span>Miktarı çarp:</span>
            {[0.5, 1, 2, 3].map((n) => (
              <button key={n} type="button" className={factor === n ? 'tab-btn active' : 'tab-btn'} onClick={() => setFactor(n)}>
                {n === 0.5 ? '\u00bd' : n}x
              </button>
            ))}
          </div>
          <ul className="ingredient-list">
            {ingredients.map((item, idx) => (
              <li key={item.id || idx}>
                <span>{item.name}</span>
                <strong>{scaleQuantity(item.RecipeIngredient?.quantity ?? item.quantity, factor)}</strong>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Hazırlanışı</h2>
      <ol className="instructions-text">
        {toSteps(recipe.instructions).map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>

      <section>
        <h2>Yorumlar ve Puanlar</h2>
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
              <textarea rows={3} value={commentBody} onChange={(e) => setCommentBody(e.target.value)} placeholder="Deneyimini paylaş..." />
            </label>
            {commentError && <p className="error-text">{commentError}</p>}
            <button type="submit" disabled={submitting}>{submitting ? 'Gönderiliyor...' : 'Yorum Ekle'}</button>
          </form>
        ) : (
          <p className="muted-text">Yorum eklemek için <Link to="/login">giriş yap</Link>.</p>
        )}
        {comments.length === 0 ? (
          <p className="muted-text">Henüz yorum yapılmamış.</p>
        ) : (
          <ul className="comment-list">
            {comments.map((c, idx) => (
              <li key={c.id || idx} className="comment-item">
                <div className="comment-meta">
                  <strong>{c.author?.name || 'Kullanıcı'}</strong>
                  <span>{c.rating ? `${c.rating}/5` : ''}</span>
                </div>
                <p>{c.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}