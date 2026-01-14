// Component to handle authenticated fetch requests
export async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...(options.headers || {}), 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    localStorage.clear();
    // user not authenticated → go to login
    window.location.href = '/login';
    throw new Error('Неоторизиран достъп' );
  }
  if (res.status === 403) {
    // not authorized → go to dashboard
    window.location.href = '/dashboard';
    throw new Error('Забранен достъп' );
  }
  return res;
}
