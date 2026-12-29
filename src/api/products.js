import { categoryName } from '../data/categories';
import { photosFor } from '../data/photos';
import { client } from './client';

// Turns a MongoDB product document into the shape the screens use.
// This is the same mapping the website does in loadProducts() (moto-shop/src/data/motorcycles.js).
export function normalizeProduct(p) {
  const brand = p.brand || '';
  return {
    id: p._id,
    name: p.name,
    brand,
    category: p.category,
    categoryName: categoryName(p.category),
    price: p.price,
    cc: p.cc ?? 0,
    topSpeed: p.topSpeed ?? 0,
    condition: p.condition || 'New',
    engine: p.engine || 'Gasoline',
    transmission: p.transmission || 'Manual',
    use: p.use || 'City',
    consumption: p.consumption ?? 0,
    colors: p.colors?.length ? p.colors : ['Black'],
    stock: p.stock ?? 0,
    rating: p.rating ?? 4,
    reviews: p.reviews ?? 0,
    year: p.year || 2025,
    discount: p.discount || 0,
    popularity: p.reviews ?? 0,
    description: p.description || '',
    // A full image address from the API wins; otherwise use the bundled photo(s) for this model.
    images: p.imageUrl ? [{ uri: p.imageUrl }] : photosFor(brand, p.name),
  };
}

// GET /api/products -> { success, count, data: Product[] }
export async function fetchProducts() {
  const { data } = await client.get('/products');
  return data.data.map(normalizeProduct);
}

// GET /api/products/:id -> { success, data: Product }
export async function fetchProduct(id) {
  const { data } = await client.get(`/products/${encodeURIComponent(id)}`);
  return normalizeProduct(data.data);
}
