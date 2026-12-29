/*
 * Smoke test of the REAL backend (ecommerce-backend) with the exact calls the mobile app makes.
 * Usage:  node scripts/smoke-test-api.js [http://localhost:3000/api]
 * Registers a throw-away user (unique email), logs in once (login is limited to 5 / 15 min), reads products.
 */
const BASE = (process.argv[2] || process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
let failed = 0;
const check = (ok, label, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? '  — ' + extra : ''}`); if (!ok) failed++; };
async function call(method, p, body, token) {
  const r = await fetch(BASE + p, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let json = null; try { json = await r.json(); } catch {}
  return { status: r.status, json };
}
(async () => {
  console.log(`API: ${BASE}`);
  const email = `mobile.smoke.${Date.now()}@example.com`, password = 'secret123';
  let r = await call('POST', '/auth/register', { name: 'Smoke Test', email, password });
  check(r.status === 201 && r.json?.success, 'register new user', `HTTP ${r.status}`);
  r = await call('POST', '/auth/register', { name: 'Smoke Test', email, password });
  check(r.status === 409, 'duplicate email rejected', `HTTP ${r.status}`);
  r = await call('POST', '/auth/register', { name: '', email: 'bad', password: '1' });
  check(r.status === 400, 'invalid registration rejected', `HTTP ${r.status}`);
  r = await call('POST', '/auth/login', { email, password });
  const token = r.json?.token;
  check(r.status === 200 && !!token && r.json?.user?.email === email, 'login returns JWT + user', `HTTP ${r.status}`);
  r = await call('GET', '/products', null, token);
  const list = r.json?.data || [];
  check(r.status === 200 && Array.isArray(list) && list.length > 0, 'GET /products', `${list.length} products`);
  if (list[0]) {
    r = await call('GET', `/products/${list[0]._id}`, null, token);
    check(r.status === 200 && r.json?.data?._id === list[0]._id, 'GET /products/:id', list[0].name);
  }
  r = await call('GET', '/products/000000000000000000000000');
  check(r.status === 404, 'unknown product id → 404', `HTTP ${r.status}`);
  r = await call('POST', '/products', { name: 'x' });
  check(r.status === 401, 'protected route without token → 401', `HTTP ${r.status}`);
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('Cannot reach the API:', e.message); process.exit(2); });
