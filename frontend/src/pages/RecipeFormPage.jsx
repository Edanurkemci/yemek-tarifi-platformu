import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createRecipe, fetchIngredients, fetchRecipeById, updateRecipe } from '../api/client';
import { useAuth } from '../context/useAuth';

const CATEGORIES = ['Ana Yemek', 'Çorba', 'Tatlı', 'Salata', 'Kahvaltı', 'İçecek', 'Hamur İşi', 'Meze', 'Zeytinyağlı'];
const emptyRow = () => ({ name: '', quantity: '' });

export default function RecipeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [prepTime, setPrepTime] = useState(30);
  const [catalog, setCatalog] = useState([]);
  const [rows, setRows] = useState([emptyRow()]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const ingRes = await fetchIngredients();
        const list = Array.isArray(ingRes) ? ingRes : ingRes?.ingredients || ingRes?.data || [];
        if (active) setCatalog(list);

        if (isEdit) {
          const recRes = await fetchRecipeById(id);
          const rec = recRes?.recipe || recRes?.data || recRes;
          if (!active) return;

          setTitle(rec.title || '');
          setCategory(rec.category || '');
          setDescription(rec.description || '');
          setInstructions(rec.instructions || '');
          setPrepTime(rec.prepTimeMinutes || 30);

          const mapped =
            Array.isArray(rec.ingredients) && rec.ingredients.length > 0
              ? rec.ingredients.map((ing) => ({
                  name: ing.name || '',
                  quantity: ing.RecipeIngredient?.quantity || ing.quantity || '',
                }))
              : [emptyRow()];
          setRows(mapped);
        }
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          navigate('/login', { replace: true });
          return;
        }
        setError(err?.status === 403 ? 'Bu tarifi düzenleme yetkiniz yok.' : err?.message || 'Form verileri yüklenemedi.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id, isEdit, navigate]);

  function updateRow(idx, field, value) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  }

  function removeRow(idx) {
    setRows((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const ingredients = rows
      .map((r) => ({ name: r.name.trim(), quantity: String(r.quantity).trim() || undefined }))
      .filter((r) => r.name.length > 0);

    const payload = {
      title: title.trim(),
      category: category.trim() || undefined,
      description: description.trim(),
      prepTimeMinutes: Number(prepTime),
      instructions: instructions.trim(),
      ingredients,
    };

    try {
      setSubmitting(true);
      if (isEdit) {
        await updateRecipe(id, payload);
        navigate(`/recipes/${id}`);
      } else {
        const created = await createRecipe(payload);
        const newId = created?.recipe?.id ?? created?.data?.id ?? created?.id;
        navigate(newId ? `/recipes/${newId}` : '/');
      }
    } catch (err) {
      if (err?.status === 401) setError('Bu işlem için giriş yapmalısınız.');
      else if (err?.status === 403) setError('Bu tarifi düzenleme veya oluşturma yetkiniz yok.');
      else setError(err?.message || err?.details?.[0]?.msg || 'Kayıt sırasında hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) return <p>Tarif eklemek veya düzenlemek için lütfen giriş yapın.</p>;
  if (loading) return <p>Tarif bilgileri yükleniyor...</p>;

  return (
    <section className="recipe-form-page">
      <h1>{isEdit ? 'Tarifi Düzenle' : 'Yeni Tarif Ekle'}</h1>

      {error && <div role="alert" className="error-text">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>
          Başlık
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>

        <label>
          Kategori
          <select value={category} onChange={(e) => setCategory(e.target.value)} required>
            <option value="">Seçiniz</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>

        <label>
          Hazırlama süresi (dakika)
          <input type="number" min="1" max="1440" value={prepTime} onChange={(e) => setPrepTime(e.target.value)} required />
        </label>

        <label>
          Açıklama
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
        </label>

        <label>
          Hazırlanış Adımları (her adımı yeni satıra yaz)
          <textarea rows={6} value={instructions} onChange={(e) => setInstructions(e.target.value)} required />
        </label>

        <fieldset>
          <legend>Malzemeler</legend>
          <datalist id="ingredient-catalog">
            {catalog.map((ing) => (
              <option key={ing.id ?? ing.name} value={ing.name} />
            ))}
          </datalist>

          {rows.map((row, idx) => (
            <div key={idx} className="ingredient-row">
              <input type="text" list="ingredient-catalog" placeholder="Malzeme adı (örn. Domates)" value={row.name} onChange={(e) => updateRow(idx, 'name', e.target.value)} />
              <input type="text" placeholder="Miktar (örn. 2 adet)" value={row.quantity} onChange={(e) => updateRow(idx, 'quantity', e.target.value)} />
              <button type="button" className="danger-btn" onClick={() => removeRow(idx)}>Sil</button>
            </div>
          ))}
          <button type="button" className="secondary-btn" onClick={() => setRows((prev) => [...prev, emptyRow()])}>Malzeme Ekle</button>
        </fieldset>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Kaydediliyor...' : isEdit ? 'Güncelle' : 'Yayınla'}
          </button>
          <button type="button" className="secondary-btn" onClick={() => navigate(-1)} disabled={submitting}>İptal</button>
        </div>
      </form>
    </section>
  );
}