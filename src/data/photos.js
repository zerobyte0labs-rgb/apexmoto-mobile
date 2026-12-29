import { PHOTOS } from './photoIndex';

// Same matching rule as the website: a photo belongs to a bike when the (normalised) file name
// starts with, or is a prefix of, "brand + model".
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

export const photosFor = (brand, name) => {
  const k = norm(`${brand}${name}`);
  if (!k) return [];
  return PHOTOS.filter((p) => k.startsWith(p.key) || p.key.startsWith(k)).map((p) => p.source);
};
