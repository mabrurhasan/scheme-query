const BASE_URL = 'http://127.0.0.1:8000';

export async function querySchemes(query, profile = {}) {
  const res = await fetch(`${BASE_URL}/api/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, profile }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function triggerIngest() {
  const res = await fetch(`${BASE_URL}/api/ingest`, { method: 'POST' });
  if (!res.ok) throw new Error(`Ingest failed: HTTP ${res.status}`);
  return res.json();
}

export async function healthCheck() {
  const res = await fetch(`${BASE_URL}/api/health`);
  return res.json();
}
