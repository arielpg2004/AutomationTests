export async function fetchRealBillingData(apiContext, period) {
  // Reemplaza con tu endpoint real
  const response = await apiContext.get(`/api/admin/billing/real-data?period=${period}`);
  const data = await response.json();
  return data;
}