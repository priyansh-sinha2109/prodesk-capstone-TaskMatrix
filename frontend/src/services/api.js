export const apiOrigin = import.meta.env.VITE_API_ORIGIN ?? (import.meta.env.DEV ? 'http://localhost:5000' : '');
export const tokenKey = 'taskmatrix.accessToken';

export async function request(path, method = 'GET', body, signal) {
  const response = await fetch(apiOrigin + '/api/v1' + path, {
    method, signal,
    headers: { Authorization: 'Bearer ' + localStorage.getItem(tokenKey), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  if (response.status === 401) {
    localStorage.removeItem(tokenKey);
    window.location.replace('/login');
  }
  if (response.status === 204) return;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message ?? 'Request failed.');
  return result;
}
export async function submitAuth(path, fields) {
  const response = await fetch(apiOrigin + '/api/v1/auth/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message ?? 'Request failed.');
  return result;
}
export async function getProfile(token, signal) {
  const response = await fetch(apiOrigin + '/api/v1/me', {
    headers: { Authorization: 'Bearer ' + token }, signal
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Unable to verify your session.');
  return response.json();
}
