import { apiRequest } from './apiClient';

export async function getCategories(filters = {}) {
  const params = new URLSearchParams();
  if (filters.mine) params.set('mine', 'true');
  const query = params.toString();
  const hasToken = Boolean(localStorage.getItem('auth_token'));
  return apiRequest(`/api/categories${query ? `?${query}` : ''}`, { auth: hasToken });
}

export async function getCategoryById(category_id) {
  return apiRequest(`/api/categories/${category_id}`, { auth: false });
}

export async function createCategory(categoryData) {
  return apiRequest('/api/categories', {
    method: 'POST',
    body: categoryData
  });
}

export async function updateCategory(category_id, categoryData) {
  return apiRequest(`/api/categories/${category_id}`, {
    method: 'PUT',
    body: categoryData
  });
}

export async function deleteCategory(category_id) {
  return apiRequest(`/api/categories/${category_id}`, {
    method: 'DELETE'
  });
}
