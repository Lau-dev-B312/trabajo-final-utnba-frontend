import { apiRequest } from './apiClient';

export async function login(email, password) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    auth: false,
    body: { email, password }
  });
}

export async function register(username, email, password) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    auth: false,
    body: { username, email, password }
  });
}

export async function resendEmailVerification(email) {
  return apiRequest(`/api/auth/verify-email/${encodeURIComponent(email)}/resend`, {
    method: 'GET',
    auth: false
  });
}

export async function verifyEmail(verification_token) {
  return apiRequest(`/api/auth/verify-email?verification_token=${encodeURIComponent(verification_token)}`, {
    method: 'GET',
    auth: false
  });
}

export async function forgotPassword(email) {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    auth: false,
    body: { email }
  });
}

export async function resetPassword(reset_token, password) {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    auth: false,
    body: { reset_token, password }
  });
}

export async function getMe() {
  return apiRequest('/api/auth/me', {
    method: 'GET',
    auth: true
  });
}

export function logout() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
}
