import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createRecipe,
  fetchIngredients,
  fetchRecipeById,
  updateRecipe,
} from '../api/client';
import { useAuth } from '../context/AuthContext';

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
        const list = Array.isArray(ingRes)
          ? ingRes
          : ingRes?.ingredients || ingRes?.data || [];
        if (active) setCatalog(list);

        if (isEdit) {
          const recRes = await fetchRecipeById(id);
          const rec = recRes?.recipe || recRes?.data || recRes;
          if (!active) return;

          setTitle(rec.title || '');
          setCategory(rec.category || '');
          setDescription(rec.description || '');
          setInstructions(rec.instructions || '');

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
        const status = err?.status ?? err?.response?.status;
        if (status === 401) {
          navigate('/login', { replace: true });
          return;
        }
        if (status === 403) {
          setError('Bu tarifi duzenleme yetkiniz yok.');
          return;
        }
        setError(err?.message || err?.response?.data?.message || 'Form verileri yuklenemedi.');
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

  function addRow() {
    setRows((prev) => [...prev, emptyRow()]);
  }

  function removeRow(idx) {
    setRows((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const ingredients = rows
      .map((r) => ({
        name: r.name.trim(),
        quantity: r.quantity.trim() || undefined,
      }))
      .filter((r) => r.name.length > 0);

    const payload = {
      title: title.trim(),
      category: category.trim() || undefined,
      description: description.trim() || undefined,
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
      const status = err?.status ?? err?.response?.status;
      if (status === 401) {
        setError('Bu islem icin giris yapmalisiniz.');
      } else if (status === 403) {
        setError('Bu tarifi duzenleme veya olusturma yetkiniz yok.');
      } else {
        setError(
          err?.message ||
            err?.details?.[0]?.msg ||
            err?.response?.data?.message ||
            'Kayit sirasinda hata olustu.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return <p>Tarif eklemek veya duzenlemek icin lutfen giris yapin.</p>;
  }

  if (loading) {
    return <p>Tarif bilgileri yukleniyor...</p>;
  }

  return (
    <section className="recipe-form-page">
      <h1>{isEdit ? 'Tarifi Duzenle' : 'Yeni Tarif Ekle'}</h1>

      {error && <div role="alert">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>
          Baslik
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>

        <label>
          Kategori
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </label>

        <label>
          Aciklama
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <label>
          Hazirlanis Adimlari
          <textarea
            rows={6}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            required
          />
        </label>

        <fieldset>
          <legend>Malzemeler</legend>
          <datalist id="ingredient-catalog">
            {catalog.map((ing) => (
              <option key={ing.id ?? ing.name} value={ing.name} />
            ))}
          </datalist>

          {rows.map((row, idx) => (
            <div key={idx}>
              <input
                type="text"
                list="ingredient-catalog"
                placeholder="Malzeme adi (orn. Domates)"
                value={row.name}
                onChange={(e) => updateRow(idx, 'name', e.target.value)}
              />

              <input
                type="text"
                placeholder="Miktar (orn. 2 adet)"
                value={row.quantity}
                onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
              />

              <button type="button" onClick={() => removeRow(idx)}>
                Sil
              </button>
            </div>
          ))}
          <button type="button" onClick={addRow}>
            Malzeme Ekle
          </button>
        </fieldset>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Kaydediliyor...' : isEdit ? 'Guncelle' : 'Yayinla'}
          </button>
          <button type="button" onClick={() => navigate(-1)} disabled={submitting}>
            Iptal
          </button>
        </div>
      </form>
    </section>
  );
}
