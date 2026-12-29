// Reads the payload of a JWT (to know when it expires). The signature is verified by the
// server on every protected request, never in the app.
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64UrlDecode(input) {
  const str = input.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const ch of str) {
    const idx = B64.indexOf(ch);
    if (idx < 0) throw new Error('Invalid base64');
    value = (value << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 0xff);
    }
  }
  // UTF-8 bytes -> string
  let out = '';
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i++];
    if (b < 0x80) out += String.fromCharCode(b);
    else if (b < 0xe0) out += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i++] & 0x3f));
    else out += String.fromCharCode(((b & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f));
  }
  return out;
}

export function decodeJwt(token) {
  try {
    const part = String(token).split('.')[1];
    return part ? JSON.parse(base64UrlDecode(part)) : null;
  } catch {
    return null;
  }
}

// Milliseconds since epoch when the token expires, or null if it has no `exp`.
export function tokenExpiresAt(token) {
  const payload = decodeJwt(token);
  return payload && typeof payload.exp === 'number' ? payload.exp * 1000 : null;
}

export function isTokenExpired(token, now = Date.now()) {
  const exp = tokenExpiresAt(token);
  return exp === null ? false : exp <= now;
}
