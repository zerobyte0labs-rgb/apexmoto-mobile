/*
 * TEST DOUBLE ONLY — NOT PART OF THE APP.
 * A stand-in for ecommerce-backend that mimics its documented API contract (same routes, status codes and
 * JSON shapes; rows are read from ecommerce-backend/seed.js) so the mobile UI can be exercised where MongoDB
 * is not available. The mobile app never imports this. Real verification: `npm run smoke` against your backend.
 * Usage: node tests/contract/stubServer.js [port]
 */
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SECRET = 'stub-secret';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sign = (p) => { const h = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(p)}`; return `${h}.${crypto.createHmac('sha256', SECRET).update(h).digest('base64url')}`; };

function loadRows() {
  const src = fs.readFileSync(path.join(__dirname, '../../../ecommerce-backend/seed.js'), 'utf8');
  const m = src.match(/const rows = (\[[\s\S]*?\n\]);/);
  const rows = eval(m[1]); // eslint-disable-line no-eval
  return rows.map(([name, brand, category, price, cc, topSpeed, condition, engine, transmission, use, consumption, colors, stock, rating, reviews, year, discount], i) => ({
    _id: (BigInt('0x507f1f77bcf86cd799439000') + BigInt(i)).toString(16).padStart(24, '0'), name, brand, category, price, cc, topSpeed, condition, engine, transmission, use, consumption, colors, stock, rating, reviews, year, discount,
    description: `${brand} ${name}: ${condition.toLowerCase()} ${category} motorcycle.`, imageUrl: '',
  }));
}

function createServer() {
  const products = loadRows();
  const users = [];
  const loginHits = [];
  const state = { failProducts: false, expiresIn: 3600 };
  const server = http.createServer((req, res) => {
    const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }); res.end(JSON.stringify(body)); };
    if (req.method === 'OPTIONS') return send(204, {});
    const url = new URL(req.url, 'http://x');
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      let body = {}; try { body = raw ? JSON.parse(raw) : {}; } catch { return send(400, { success: false, message: 'Invalid JSON' }); }
      const p = url.pathname;
      if (p === '/__control' && req.method === 'POST') { Object.assign(state, body); return send(200, state); }
      if (p === '/api/auth/register' && req.method === 'POST') {
        const { name, email, password } = body; const errors = [];
        if (!name || !String(name).trim()) errors.push('Name is required');
        if (!/^\S+@\S+\.\S+$/.test(email || '')) errors.push('Valid email is required');
        if (!password || String(password).length < 6) errors.push('Password must be at least 6 characters');
        if (errors.length) return send(400, { success: false, message: 'Validation failed', errors });
        if (users.find((u) => u.email === email.toLowerCase())) return send(409, { success: false, message: 'Email already registered' });
        const u = { _id: crypto.randomBytes(12).toString('hex'), name: name.trim(), email: email.toLowerCase(), password };
        users.push(u);
        return send(201, { success: true, message: 'User registered', data: { _id: u._id, name: u.name, email: u.email } });
      }
      if (p === '/api/auth/login' && req.method === 'POST') {
        const now = Date.now(); while (loginHits.length && now - loginHits[0] > 15 * 60e3) loginHits.shift();
        if (loginHits.length >= 5) return send(429, { success: false, message: 'Too many login attempts, please try again later.' });
        loginHits.push(now);
        const u = users.find((x) => x.email === String(body.email || '').toLowerCase() && x.password === body.password);
        if (!u) return send(401, { success: false, message: 'Invalid email or password' });
        const iat = Math.floor(now / 1000);
        return send(200, { success: true, message: 'Login successful', token: sign({ id: u._id, email: u.email, iat, exp: iat + state.expiresIn }), user: { _id: u._id, name: u.name, email: u.email } });
      }
      if (p === '/api/products' && req.method === 'GET') {
        if (state.failProducts) return send(500, { success: false, message: 'Server error' });
        const cat = url.searchParams.get('category');
        const data = cat ? products.filter((x) => x.category === cat) : products;
        return send(200, { success: true, count: data.length, data });
      }
      if (p.startsWith('/api/products') && ['POST', 'PUT', 'DELETE'].includes(req.method) && !/^Bearer .+/.test(req.headers.authorization || '')) return send(401, { success: false, message: 'Not authorized, no token' });
      const m = p.match(/^\/api\/products\/(.+)$/);
      if (m && req.method === 'GET') {
        if (!/^[0-9a-f]{24}$/.test(m[1])) return send(400, { success: false, message: 'Invalid product id' });
        const x = products.find((q) => q._id === m[1]);
        return x ? send(200, { success: true, data: x }) : send(404, { success: false, message: 'Product not found' });
      }
      return send(404, { success: false, message: 'Route not found' });
    });
  });
  return { server, state };
}
module.exports = { createServer };
if (require.main === module) {
  const port = Number(process.argv[2]) || 3000;
  createServer().server.listen(port, () => console.log(`contract stub on :${port}`));
}
