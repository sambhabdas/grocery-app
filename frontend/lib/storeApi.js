import axios from 'axios';
import { API_BASE, seedCatalog } from './catalog';

function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function apiError(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

export async function loadCatalog() {
  const response = await axios.get(`${API_BASE}/api/catalog`);
  if (!response.data?.initialized) {
    const seeded = await axios.post(`${API_BASE}/api/catalog/init`, seedCatalog());
    return seeded.data;
  }
  return response.data;
}

export async function saveCatalog(partial, token) {
  const response = await axios.put(`${API_BASE}/api/catalog`, partial, {
    headers: authHeader(token),
  });
  return response.data;
}

export async function createOrder(order) {
  const response = await axios.post(`${API_BASE}/api/orders`, order);
  return response.data;
}

export async function fetchOrders(token) {
  const response = await axios.get(`${API_BASE}/api/orders`, { headers: authHeader(token) });
  return response.data;
}

export async function fetchOrdersByEmail(email) {
  const response = await axios.get(`${API_BASE}/api/orders`, { params: { email } });
  return response.data;
}

export async function updateOrderStatus(id, status, token) {
  const response = await axios.patch(`${API_BASE}/api/orders/${id}`, { status }, {
    headers: authHeader(token),
  });
  return response.data;
}

export async function fetchUsers(token) {
  const response = await axios.get(`${API_BASE}/api/users`, { headers: authHeader(token) });
  return response.data;
}

export async function updateAccount(id, body, token) {
  const response = await axios.put(`${API_BASE}/api/users/${id}`, body, {
    headers: authHeader(token),
  });
  return response.data;
}

export async function deleteAccount(id, token) {
  await axios.delete(`${API_BASE}/api/users/${id}`, { headers: authHeader(token) });
}
