// The 12 categories, identical to the website (moto-shop/src/data/motorcycles.js).
export const CATEGORIES = [
  { slug: 'sport', name: 'Sport Bikes', blurb: 'Track-bred speed' },
  { slug: 'classic', name: 'Classic', blurb: 'Retro soul' },
  { slug: 'street', name: 'Street / Naked', blurb: 'Urban attitude' },
  { slug: 'scooter', name: 'Scooters', blurb: 'City commuting' },
  { slug: 'delivery', name: 'Delivery', blurb: 'Built to work all day' },
  { slug: 'touring', name: 'Touring', blurb: 'Miles of comfort' },
  { slug: 'adventure', name: 'Adventure / Trail', blurb: 'Any road, any terrain' },
  { slug: 'cruiser', name: 'Cruisers', blurb: 'Relaxed and bold' },
  { slug: 'dirt', name: 'Dirt / Motocross', blurb: 'Lightweight off-road' },
  { slug: 'electric', name: 'Electric', blurb: 'Silent and clean' },
  { slug: 'utility', name: 'Utility & Commercial', blurb: 'Professional workhorses' },
  { slug: 'moped', name: 'Mopeds & Small', blurb: 'Affordable starters' },
];

export const categoryName = (slug) => CATEGORIES.find((c) => c.slug === slug)?.name || slug;
