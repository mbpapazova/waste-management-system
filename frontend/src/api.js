import { authFetch } from './auth';

// Helper to build query strings
function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    search.append(k, v);
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

// Helper to handle JSON responses and errors
async function handleJson(res, fallbackMessage = 'Неуспешна операция') {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || fallbackMessage);
  }
  return res.json();
}

// Containers 
export async function fetchContainers(params = {}) {
  const res = await authFetch(`/api/containers${buildQuery(params)}`);
  return handleJson(res, 'Неуспешно зареждане на контейнерите');
}

// Single container
export async function fetchContainer(id) {
  const res = await authFetch(`/api/containers/${id}`);
  return handleJson(res, 'Неуспешно зареждане на контейнер');
}

// Create, update, delete container
export async function createContainer(payload) {
  const res = await authFetch('/api/containers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно създаване на контейнер');
}

// Update container
export async function updateContainer(id, payload) {
  const res = await authFetch(`/api/containers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно обновяване на контейнер');
}

// Update container status
export async function updateContainerStatus(id, status) {
  const res = await authFetch(`/api/containers/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return handleJson(res, 'Неуспешна промяна на статус');
}

// Delete container
export async function deleteContainer(id) {
  const res = await authFetch(`/api/containers/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на контейнер');
}

// Events
export async function fetchEvents(params = {}) {
  const res = await authFetch(`/api/events${buildQuery(params)}`);
  return handleJson(res, 'Неуспешно зареждане на събития');
}

// Delete event
export async function deleteEvent(id) {
  const res = await authFetch(`/api/events/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на събитие');
}

// Add event to container
export async function addContainerEvent(containerId, payload) {
  const res = await authFetch(`/api/containers/${containerId}/events`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно записване на събитие');
}

// Metrics & alerts
export async function fetchMetricsOverview(days = 7) {
  const res = await authFetch(`/api/metrics/overview${buildQuery({ days })}`);
  return handleJson(res, 'Неуспешно зареждане на метриките');
}

// Alerts
export async function fetchAlerts() {
  const res = await authFetch('/api/alerts');
  return handleJson(res, 'Неуспешно зареждане на алармите');
}

// Trucks
export async function fetchTrucks() {
  const res = await authFetch('/api/trucks');
  return handleJson(res, 'Неуспешно зареждане на камиони');
}

// Create truck
export async function createTruck(payload) {
  const res = await authFetch('/api/trucks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно създаване на камион');
}

// Delete truck
export async function deleteTruck(id) {
  const res = await authFetch(`/api/trucks/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на камион');
}

// Routes
export async function fetchRoutes(params = {}) {
  const res = await authFetch(`/api/routes${buildQuery(params)}`);
  return handleJson(res, 'Неуспешно зареждане на маршрути');
}

// Single route
export async function fetchRoute(id) {
  const res = await authFetch(`/api/routes/${id}`);
  return handleJson(res, 'Неуспешно зареждане на маршрут');
}

// Create route
export async function createRoute(payload) {
  const res = await authFetch('/api/routes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно създаване на маршрут');
}

// Update route
export async function updateRoute(id, payload) {
  const res = await authFetch(`/api/routes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно обновяване на маршрут');
}

// Update route stop
export async function updateRouteStop(routeId, stopId, payload) {
  const res = await authFetch(`/api/routes/${routeId}/stops/${stopId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно обновяване на спирка');
}

// Delete route
export async function deleteRoute(id) {
  const res = await authFetch(`/api/routes/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на маршрут');
}

// Subscribers
export async function fetchSubscribers(params = {}) {
  const res = await authFetch(`/api/subscribers${buildQuery(params)}`);
  return handleJson(res, 'Неуспешно зареждане на абонати');
}

// Create subscriber
export async function createSubscriber(payload) {
  const res = await authFetch('/api/subscribers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно създаване на абонат');
}

// Update subscriber
export async function updateSubscriber(id, payload) {
  const res = await authFetch(`/api/subscribers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно обновяване на абонат');
}

// Delete subscriber
export async function deleteSubscriber(id) {
  const res = await authFetch(`/api/subscribers/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на абонат');
}

// Users (admin only)
export async function fetchUsers() {
  const res = await authFetch('/api/users');
  return handleJson(res, 'Неуспешно зареждане на потребители');
}

// Create user
export async function createUser(payload) {
  const res = await authFetch('/api/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно създаване на потребител');
}

// Update user role
export async function updateUserRole(id, role) {
  const res = await authFetch(`/api/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
  return handleJson(res, 'Неуспешна промяна на роля');
}

// Delete user
export async function deleteUser(id) {
  const res = await authFetch(`/api/users/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на потребител');
}

// Violations
export async function fetchViolations(params = {}) {
  const res = await authFetch(`/api/violations${buildQuery(params)}`);
  return handleJson(res, 'Неуспешно зареждане на нарушения');
}

// Create violation
export async function createViolation(payload) {
  const res = await authFetch('/api/violations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно създаване на нарушение');
}

// Update violation
export async function updateViolation(id, payload) {
  const res = await authFetch(`/api/violations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return handleJson(res, 'Неуспешно обновяване на нарушение');
}

// Delete violation
export async function deleteViolation(id) {
  const res = await authFetch(`/api/violations/${id}`, { method: 'DELETE' });
  return handleJson(res, 'Неуспешно изтриване на нарушение');
}
