// Money and price helpers. Same rules as the website (data/motorcycles.js).
export const money = (n) => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const finalPrice = (bike) => Math.round(bike.price * (1 - (bike.discount || 0) / 100));

export const stockLabel = (stock) => {
  if (stock < 1) return { text: 'Out of stock', tone: 'out' };
  if (stock <= 3) return { text: `Only ${stock} left`, tone: 'low' };
  return { text: 'In stock', tone: 'in' };
};
