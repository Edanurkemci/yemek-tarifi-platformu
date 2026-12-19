const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

export async function apiRequest(path, { method = 'GET', body, token, skipAuthHandler = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const authToken = token ?? localStorage.getItem('auth_token');
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const netErr = new Error('Sunucuya ulasilamiyor. Lutfen baglantinizi ve backend servisini kontrol edin.');
    netErr.status = 0;
    throw netErr;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !skipAuthHandler && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const message = data?.error || data?.message || `Istek hatasi (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.details = data?.errors;
    throw err;
  }

  return data;
}
export async function fetchIngredients(q = '') {
  const qs = q ? `?q=${encodeURIComponent(q)}` : '';
  return apiRequest(`/ingredients${qs}`);
}

export async function fetchRecipeById(id) {
  return apiRequest(`/recipes/${id}`);
}

export async function createRecipe(payload) {
  return apiRequest('/recipes', { method: 'POST', body: payload });
}

export async function updateRecipe(id, payload) {
  return apiRequest(`/recipes/${id}`, { method: 'PUT', body: payload });
}
