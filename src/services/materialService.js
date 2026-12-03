import { apiRequest } from './apiClient';

export async function getMaterials(filters = {}) {
  const params = new URLSearchParams();
  if (filters.tipo_operacion) params.set('tipo_operacion', filters.tipo_operacion);
  if (filters.estado) params.set('estado', filters.estado);
  if (filters.categoria_id) params.set('categoria_id', filters.categoria_id);
  if (filters.search) params.set('search', filters.search);
  if (filters.mine) params.set('mine', 'true');

  const query = params.toString();
  const hasToken = Boolean(localStorage.getItem('auth_token'));
  return apiRequest(`/api/materials${query ? `?${query}` : ''}`, { auth: hasToken });
}

export async function getMaterialById(material_id) {
  return apiRequest(`/api/materials/${material_id}`, { auth: false });
}

export async function createMaterial(materialData) {
  return apiRequest('/api/materials', {
    method: 'POST',
    body: materialData
  });
}

export async function updateMaterial(material_id, materialData) {
  return apiRequest(`/api/materials/${material_id}`, {
    method: 'PUT',
    body: materialData
  });
}

export async function deleteMaterial(material_id) {
  return apiRequest(`/api/materials/${material_id}`, {
    method: 'DELETE'
  });
}

export async function getMaterialInquiries(material_id) {
  return apiRequest(`/api/materials/${material_id}/inquiries`);
}

export async function createMaterialInquiry(material_id, payload) {
  return apiRequest(`/api/materials/${material_id}/inquiries`, {
    method: 'POST',
    body: payload
  });
}

export async function replyMaterialInquiry(material_id, inquiry_id, respuesta_vendedor) {
  return apiRequest(`/api/materials/${material_id}/inquiries/${inquiry_id}/reply`, {
    method: 'PUT',
    body: { respuesta_vendedor }
  });
}

