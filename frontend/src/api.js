const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');

export class ApiClientError extends Error {
  constructor(message, status, errors = null, code = null, meta = null) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
    this.code = code;
    this.meta = meta;
  }
}

export async function apiRequest(path, options = {}) {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...rest,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    throw new ApiClientError(
      data?.message || 'Something went wrong. Please try again.',
      response.status,
      data?.errors || null,
      data?.code || null,
      data?.meta || null
    );
  }

  return data;
}

// Auth endpoints
export const registerRestaurant = (payload) =>
  apiRequest('/auth/register', { method: 'POST', body: payload });

export const verifyOwnerEmail = (payload) =>
  apiRequest('/auth/verify-email', { method: 'POST', body: payload });

export const resendVerificationOtp = (payload) =>
  apiRequest('/auth/resend-otp', { method: 'POST', body: payload });

export const loginOwner = (payload) =>
  apiRequest('/auth/login', { method: 'POST', body: payload });

export const logoutOwner = () =>
  apiRequest('/auth/logout', { method: 'POST' });

export const fetchCurrentUser = () =>
  apiRequest('/auth/me', { method: 'GET' });

// Restaurant endpoints
export const fetchMyRestaurant = () =>
  apiRequest('/restaurant/me', { method: 'GET' });
