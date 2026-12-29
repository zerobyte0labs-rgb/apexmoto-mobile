import { filterProducts, matchesQuery, sortProducts } from '../../src/utils/catalog';
import { decodeJwt, isTokenExpired, tokenExpiresAt } from '../../src/utils/jwt';
import { validateLogin, validateRegister } from '../../src/utils/validation';
import { normalizeProduct } from '../../src/api/products';
import { photosFor } from '../../src/data/photos';

// Same shape the Express API returns for a product (Mongoose document as JSON)
const doc = (over = {}) => ({
  _id: '64b7f0c2a1b2c3d4e5f6a7b8', name: 'MT-07', brand: 'Yamaha', category: 'street', price: 7999, cc: 689, topSpeed: 200,
  condition: 'New', engine: 'Gasoline', transmission: 'Manual', use: 'City', consumption: 4.2, colors: ['Blue', 'Black'], stock: 9,
  rating: 4.8, reviews: 411, year: 2025, discount: 0, description: 'd', imageUrl: '', ...over,
});

// A JWT like the one the backend signs: {id, email, iat, exp}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (payload) => `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.signature`;

describe('validation (same rules as the backend)', () => {
  it('login', () => {
    expect(validateLogin({ email: 'a@b.co', password: 'x' })).toEqual({});
    expect(Object.keys(validateLogin({ email: 'bad', password: '' }))).toEqual(['email', 'password']);
  });
  it('register', () => {
    expect(validateRegister({ name: 'Aya', email: 'a@b.co', password: '123456' })).toEqual({});
    expect(Object.keys(validateRegister({ name: 'A', email: 'nope', password: '123' }))).toEqual(['name', 'email', 'password']);
  });
});

describe('JWT helpers', () => {
  it('reads the expiry from the token payload', () => {
    const t = jwt({ id: '1', email: 'a@b.co', iat: 1000, exp: 4600 });
    expect(decodeJwt(t).email).toBe('a@b.co');
    expect(tokenExpiresAt(t)).toBe(4600 * 1000);
    expect(isTokenExpired(t, 4599 * 1000)).toBe(false);
    expect(isTokenExpired(t, 4600 * 1000)).toBe(true);
  });
  it('handles unicode and garbage safely', () => {
    expect(decodeJwt(jwt({ name: 'Zeddoun Ayä', exp: 1 })).name).toBe('Zeddoun Ayä');
    expect(decodeJwt('not-a-token')).toBeNull();
    expect(isTokenExpired('not-a-token')).toBe(false);
  });
});

describe('product mapping', () => {
  it('maps an API product like the website does', () => {
    const b = normalizeProduct(doc());
    expect(b).toMatchObject({ id: '64b7f0c2a1b2c3d4e5f6a7b8', categoryName: 'Street / Naked', popularity: 411, stock: 9 });
    expect(b.images.length).toBeGreaterThan(0); // bundled photo for Yamaha MT-07
  });
  it('fills defaults for missing optional fields', () => {
    const b = normalizeProduct({ _id: 'x', name: 'Mystery', category: 'weird', price: 1, description: '' });
    expect(b).toMatchObject({ brand: '', colors: ['Black'], stock: 0, rating: 4, discount: 0, categoryName: 'weird', images: [] });
  });
  it('uses imageUrl from the API when present', () => {
    expect(normalizeProduct(doc({ imageUrl: 'https://img.example/x.jpg' })).images).toEqual([{ uri: 'https://img.example/x.jpg' }]);
  });
  it('matches photos by brand + model, two photos for the MT-07', () => {
    expect(photosFor('Yamaha', 'MT-07')).toHaveLength(2);
    expect(photosFor('Zero', 'SR/F')).toHaveLength(1);
    expect(photosFor('Royal Enfield', 'Classic 350')).toHaveLength(1);
    expect(photosFor('Nobody', 'Nothing')).toHaveLength(0);
  });
});

describe('search, filter, sort', () => {
  const list = [
    normalizeProduct(doc()),
    normalizeProduct(doc({ _id: '2', name: 'PCX 160', brand: 'Honda', category: 'scooter', price: 3899, stock: 20, reviews: 520, rating: 4.6 })),
    normalizeProduct(doc({ _id: '3', name: 'Z650', brand: 'Kawasaki', category: 'street', price: 7699, discount: 12, stock: 0, reviews: 173, rating: 4.6 })),
  ];
  it('searches by name, brand, model and category, ignoring symbols', () => {
    expect(matchesQuery(list[0], 'mt07')).toBe(true);
    expect(matchesQuery(list[0], 'yamaha')).toBe(true);
    expect(matchesQuery(list[1], 'scooters')).toBe(true); // category name "Scooters" matches
    expect(matchesQuery(list[1], 'cruiser')).toBe(false);
    expect(matchesQuery(list[1], 'honda scooter')).toBe(true);
    expect(matchesQuery(list[0], 'ducati')).toBe(false);
  });
  it('filters by category and stock', () => {
    expect(filterProducts(list, { category: 'street' }).map((b) => b.name)).toEqual(['MT-07', 'Z650']);
    expect(filterProducts(list, { inStockOnly: true }).map((b) => b.name)).toEqual(['MT-07', 'PCX 160']);
    expect(filterProducts(list, { query: 'zzz' })).toHaveLength(0);
  });
  it('sorts by popularity, price (after discount) and rating', () => {
    expect(sortProducts(list, 'popular').map((b) => b.name)).toEqual(['PCX 160', 'MT-07', 'Z650']);
    expect(sortProducts(list, 'price-asc').map((b) => b.name)).toEqual(['PCX 160', 'Z650', 'MT-07']);
    expect(sortProducts(list, 'price-desc').map((b) => b.name)).toEqual(['MT-07', 'Z650', 'PCX 160']);
    expect(sortProducts(list, 'rating')[0].name).toBe('MT-07');
  });
});
