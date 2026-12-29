import api from './api';

/**
 * Calls GET /api/v1/health to verify backend and database connectivity.
 */
export async function checkApiHealth() {
  const response = await api.get('/health');
  return response.data;
}
